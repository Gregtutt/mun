# Deployment Architecture — Infrastructure Unit

## Deployment Strategy

### CDK Deployment Pipeline

```
Developer Machine
      |
      | cdk deploy --context env=dev
      v
CloudFormation
      |
      | Creates/Updates resources
      v
AWS Account (dev)
      |
      | (same CDK code, different context)
      v
AWS Account (prod)  [future: separate account]
```

### Deployment Commands

```bash
# First-time setup
npm install
cdk bootstrap aws://{account}/{region}

# Deploy dev environment
cdk deploy --context env=dev --context alarmEmail=dev@example.com

# Deploy prod environment
cdk deploy --context env=prod --context alarmEmail=ops@example.com

# Destroy dev environment (cleanup)
cdk destroy --context env=dev

# Diff before deploy (review changes)
cdk diff --context env=dev
```

### Deployment Outputs
After deployment, CDK outputs all values needed by the Application unit:
```
MunkeyInfraStack.CognitoUserPoolId = us-east-1_xxxxx
MunkeyInfraStack.CognitoClientId = xxxxxxxxxx
MunkeyInfraStack.DynamoDBTableName = MunkeyTable-xxx
MunkeyInfraStack.WebSocketTableName = WebSocketConnections-xxx
MunkeyInfraStack.FrontendBucketName = munkey-frontend-xxx
MunkeyInfraStack.ROPBucketName = munkey-rop-xxx
MunkeyInfraStack.ExportsBucketName = munkey-exports-xxx
MunkeyInfraStack.CloudFrontDistributionId = EXXXXXXXXX
MunkeyInfraStack.CloudFrontDomainName = dxxxxxxxxx.cloudfront.net
MunkeyInfraStack.RestApiEndpoint = https://xxx.execute-api.us-east-1.amazonaws.com/prod
MunkeyInfraStack.WebSocketApiEndpoint = wss://xxx.execute-api.us-east-1.amazonaws.com/prod
MunkeyInfraStack.LambdaExecutionRoleArn = arn:aws:iam::xxx:role/MunkeyLambdaRole
MunkeyInfraStack.BedrockAccessRoleArn = arn:aws:iam::xxx:role/MunkeyBedrockRole
MunkeyInfraStack.BedrockKnowledgeBaseId = xxxxxxxxxx
```

---

## Architecture Diagram

```
+------------------------------------------------------------------+
|                        AWS Account                                |
|                                                                   |
|  +------------------+    +------------------------------------+   |
|  | CloudFront (CDN) |--->| S3: Frontend Bucket                |   |
|  | + Security Hdrs  |    | (React SPA static files)           |   |
|  +--------+---------+    +------------------------------------+   |
|           |                                                       |
|  +--------v---------+    +------------------------------------+   |
|  | API Gateway REST  |--->| Lambda Functions (Application)    |   |
|  | + Cognito Auth    |    | (deployed by Application unit)    |   |
|  +------------------+    +----------------+-------------------+   |
|                                           |                       |
|  +------------------+                     |                       |
|  | API Gateway WS   |--->  Lambda WS  ----+                      |
|  | + Custom Auth     |    Handlers        |                       |
|  +------------------+                     |                       |
|                                           v                       |
|  +------------------+    +------------------------------------+   |
|  | Cognito          |    | DynamoDB                           |   |
|  | User Pool        |    | MunkeyTable + WebSocketConnections |   |
|  | + Google OAuth   |    +------------------------------------+   |
|  +------------------+                                             |
|                          +------------------------------------+   |
|  +------------------+    | S3: ROP Documents                  |   |
|  | Bedrock          |--->| S3: Exports                        |   |
|  | Knowledge Base   |    +------------------------------------+   |
|  +------------------+                                             |
|                          +------------------------------------+   |
|  +------------------+    | CloudWatch                         |   |
|  | SNS Topic        |<---| Alarms + Dashboard + Log Groups    |   |
|  | (alarm emails)   |    +------------------------------------+   |
|  +------------------+                                             |
+------------------------------------------------------------------+
```

---

## Local Development Architecture

```
Developer Machine (Local)
      |
      +-- React Dev Server (Vite, port 3000)
      |     +-- API calls → localhost:3001 (SAM CLI)
      |     +-- WebSocket → localhost:3002 (ws server)
      |
      +-- SAM CLI (port 3001)
      |     +-- Emulates API Gateway + Lambda
      |     +-- Points to DynamoDB Local
      |
      +-- Local WebSocket Server (port 3002)
      |     +-- ws library, mimics API Gateway WS
      |
      +-- DynamoDB Local (Docker, port 8000)
      |     +-- Same table schema as production
      |
      +-- Mock Auth Middleware
            +-- Bypasses Cognito, injects test user token
```

### Local Environment Variables (.env.local)
```
COGNITO_USER_POOL_ID=local
COGNITO_CLIENT_ID=local
DYNAMODB_ENDPOINT=http://localhost:8000
DYNAMODB_TABLE_NAME=MunkeyTable
WEBSOCKET_TABLE_NAME=WebSocketConnections
ROP_BUCKET_NAME=local-rop
EXPORTS_BUCKET_NAME=local-exports
REST_API_ENDPOINT=http://localhost:3001
WEBSOCKET_API_ENDPOINT=ws://localhost:3002
BEDROCK_KNOWLEDGE_BASE_ID=mock
CLOUDFRONT_DOMAIN=http://localhost:3000
AUTH_MODE=local
```

---

## Cost Estimate

### Initial Scale (5 conferences, 50 users)

| Service | Estimated Monthly Cost |
|---|---|
| DynamoDB (on-demand) | $1-2 (minimal read/write units) |
| Lambda | $0 (free tier: 1M requests/month) |
| API Gateway REST | $0-1 (free tier: 1M calls/month) |
| API Gateway WebSocket | $0-1 (free tier: 1M messages/month) |
| S3 | $0.50 (minimal storage) |
| CloudFront | $0-1 (free tier: 1TB/month) |
| Cognito | $0 (free tier: 50K MAU) |
| Bedrock | $2-5 (per AI query, paid tier only) |
| CloudWatch | $0-1 (minimal metrics/logs) |
| **Total** | **~$5-15/month** |

### Growth Path (100 conferences, 5000 users)
All services scale automatically. Estimated: ~$50-150/month. No infrastructure changes needed.
