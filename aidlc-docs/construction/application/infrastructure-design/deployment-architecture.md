# Deployment Architecture — Unit 2: Application

## Deployment Strategy

### Build & Deploy Pipeline

```
Developer Machine
      |
      | 1. npm run build (all packages)
      v
@munkey/shared    → tsc → dist/
@munkey/frontend  → vite build → dist/ (static SPA)
@munkey/backend   → esbuild (via CDK NodejsFunction) → bundled per handler
      |
      | 2. cdk deploy MunkeyAppStack
      v
CloudFormation
      |
      | Creates/Updates Lambda functions + API routes
      | Deploys frontend to S3 + invalidates CloudFront
      v
AWS Account
```

### Deployment Commands

```bash
# Prerequisites: Infrastructure unit must be deployed first
# Export infrastructure outputs
aws cloudformation describe-stacks \
  --stack-name MunkeyInfraStack-dev \
  --query 'Stacks[0].Outputs' > infra-outputs.json

# Install all workspace dependencies
npm install

# Build shared package first
npm run build -w packages/shared

# Build frontend
npm run build -w packages/frontend

# Deploy application stack (builds backend via esbuild automatically)
cd infrastructure
cdk deploy MunkeyAppStack-dev \
  --context env=dev \
  --context infraStackName=MunkeyInfraStack-dev

# Deploy to production
cdk deploy MunkeyAppStack-prod \
  --context env=prod \
  --context infraStackName=MunkeyInfraStack-prod
```

### Cross-Stack References

The Application stack imports Infrastructure stack outputs:

```typescript
// In MunkeyAppStack
const infraStack = 'MunkeyInfraStack-' + environment;

const tableName = Fn.importValue(`${infraStack}:DynamoDBTableName`);
const wsTableName = Fn.importValue(`${infraStack}:WebSocketTableName`);
const userPoolId = Fn.importValue(`${infraStack}:CognitoUserPoolId`);
const clientId = Fn.importValue(`${infraStack}:CognitoClientId`);
const ropBucket = Fn.importValue(`${infraStack}:ROPBucketName`);
const exportsBucket = Fn.importValue(`${infraStack}:ExportsBucketName`);
const frontendBucket = Fn.importValue(`${infraStack}:FrontendBucketName`);
const wsEndpoint = Fn.importValue(`${infraStack}:WebSocketApiEndpoint`);
const restEndpoint = Fn.importValue(`${infraStack}:RestApiEndpoint`);
const lambdaRoleArn = Fn.importValue(`${infraStack}:LambdaExecutionRoleArn`);
const bedrockRoleArn = Fn.importValue(`${infraStack}:BedrockAccessRoleArn`);
const kbId = Fn.importValue(`${infraStack}:BedrockKnowledgeBaseId`);
const cfDomain = Fn.importValue(`${infraStack}:CloudFrontDomainName`);
const cfDistId = Fn.importValue(`${infraStack}:CloudFrontDistributionId`);
```

Note: Infrastructure stack outputs must be exported as `CfnOutput` with `exportName` for cross-stack import. This requires a minor update to the Infrastructure unit's stack outputs.

---

## Architecture Diagram

```
+------------------------------------------------------------------+
|                        AWS Account                                |
|                                                                   |
|  +------------------+    +------------------------------------+   |
|  | CloudFront (CDN) |--->| S3: Frontend Bucket                |   |
|  | (from Infra unit)|    | (SPA deployed by App unit)         |   |
|  +--------+---------+    +------------------------------------+   |
|           |                                                       |
|  +--------v---------+    +------------------------------------+   |
|  | API Gateway REST  |    | Lambda Functions (46)              |   |
|  | (from Infra unit) |--->| Auth (3) | Conf (5) | Debate (3)  |   |
|  | + route integs    |    | Speaker (5) | Motion (5) | Vote(4)|   |
|  | (from App unit)   |    | RollCall (4) | Resolution (6)     |   |
|  +------------------+    | AI (2) | Export (2) | Log (2)      |   |
|                          | Press (2) | WebSocket (3)          |   |
|  +------------------+    +----------------+-------------------+   |
|  | API Gateway WS   |         |                                   |
|  | (from Infra unit) |----+    |                                   |
|  | + route integs   |    |    v                                   |
|  | (from App unit)  |    |  +-----------------------------+      |
|  +------------------+    |  | DynamoDB (from Infra unit)   |      |
|                          |  | MunkeyTable + WS Connections |      |
|                          |  +-----------------------------+      |
|                          |                                        |
|                          |  +-----------------------------+      |
|                          +->| S3: ROP + Exports            |      |
|                             | (from Infra unit)            |      |
|                             +-----------------------------+      |
|                                                                   |
|                             +-----------------------------+      |
|                             | Bedrock Knowledge Base       |      |
|                             | (from Infra unit)            |      |
|                             +-----------------------------+      |
+------------------------------------------------------------------+
```

---

## Frontend Deployment

### Build Output
```
packages/frontend/dist/
  index.html              # Entry point (no-cache)
  assets/
    index-[hash].js       # Main bundle (long cache)
    index-[hash].css      # Styles (long cache)
    vendor-[hash].js      # Vendor chunk (long cache)
    [route]-[hash].js     # Route chunks (lazy loaded)
```

### S3 Upload Strategy
```typescript
// CDK BucketDeployment
new s3deploy.BucketDeployment(this, 'DeployFrontend', {
  sources: [s3deploy.Source.asset('../packages/frontend/dist')],
  destinationBucket: frontendBucket,
  distribution: cfDistribution,
  distributionPaths: ['/*'],  // Invalidate all paths
  cacheControl: [
    // index.html: no cache (always fresh)
    s3deploy.CacheControl.fromString('no-cache, no-store, must-revalidate'),
  ],
});
// Hashed assets get long cache via CloudFront CachingOptimized policy
```

---

## Local Development Architecture

```
Developer Machine (Local)
      |
      +-- Vite Dev Server (port 5173)
      |     +-- Hot module replacement
      |     +-- API proxy → localhost:3001
      |     +-- WebSocket proxy → localhost:3002
      |
      +-- SAM CLI (port 3001)
      |     +-- Emulates API Gateway + Lambda
      |     +-- Uses LambdaExecutionRole equivalent locally
      |     +-- Points to DynamoDB Local
      |
      +-- Local WebSocket Server (port 3002)
      |     +-- Node.js ws library
      |     +-- Mimics API Gateway WebSocket behavior
      |
      +-- DynamoDB Local (Docker, port 8000)
      |     +-- Same table schema as production
      |     +-- Seeded with test data
      |
      +-- Mock Auth Middleware
            +-- Bypasses Cognito JWT validation
            +-- Injects configurable test user (admin/chair/delegate/observer)
```

### Vite Proxy Config
```typescript
// vite.config.ts
export default defineConfig({
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
```

### SAM Template (local only)
```yaml
# template.yaml (for SAM CLI local development)
AWSTemplateFormatVersion: '2010-09-09'
Transform: AWS::Serverless-2016-10-31

Globals:
  Function:
    Runtime: nodejs20.x
    Timeout: 30
    Environment:
      Variables:
        DYNAMODB_ENDPOINT: http://host.docker.internal:8000
        DYNAMODB_TABLE_NAME: MunkeyTable
        WEBSOCKET_TABLE_NAME: WebSocketConnections
        AUTH_MODE: local
        ENVIRONMENT: dev

Resources:
  # One function per route (abbreviated)
  AuthLoginFunction:
    Type: AWS::Serverless::Function
    Properties:
      Handler: src/handlers/auth/login.handler
      Events:
        Api:
          Type: Api
          Properties:
            Path: /api/auth/login
            Method: POST
  # ... (all 43 REST routes)
```

---

## Deployment Sequence

```
1. Deploy Infrastructure unit (if not already deployed)
   → cdk deploy MunkeyInfraStack-dev

2. Build shared package
   → npm run build -w packages/shared

3. Build frontend
   → npm run build -w packages/frontend

4. Deploy Application unit
   → cdk deploy MunkeyAppStack-dev
   → Creates Lambda functions
   → Adds API Gateway route integrations
   → Uploads frontend to S3
   → Invalidates CloudFront cache

5. Verify
   → Open https://{cloudfront-domain}
   → Test auth flow
   → Test debate flow
```
