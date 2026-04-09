# Infrastructure Design — Infrastructure Unit

## Overview
Concrete AWS service mapping for each logical CDK construct defined in NFR Design.

---

## Service Mapping

### AuthConstruct → Amazon Cognito

| Resource | AWS Service | Configuration |
|---|---|---|
| User Pool | Cognito User Pool | Self sign-up enabled, email verification, password policy (min 8, upper+lower+numbers) |
| App Client | Cognito App Client | Public client (no secret), OAuth 2.0 flows: Authorization Code + Implicit, callback URLs: CloudFront domain + localhost (dev) |
| Google IdP | Cognito Identity Provider | Google OAuth 2.0, client ID/secret from SSM Parameter Store |
| Custom Attributes | Cognito User Pool Schema | `custom:role` (string, mutable) |

**CDK Construct**: `aws-cdk-lib/aws-cognito.UserPool`, `UserPoolClient`, `UserPoolIdentityProviderGoogle`

---

### DataConstruct → Amazon DynamoDB

| Resource | AWS Service | Configuration |
|---|---|---|
| MunkeyTable | DynamoDB Table | PK: `PK` (S), SK: `SK` (S), billing: PAY_PER_REQUEST, encryption: AWS_MANAGED, PITR: enabled |
| GSI-1 | DynamoDB GSI | PK: `GSI1PK` (S), SK: `GSI1SK` (S), projection: ALL |
| GSI-2 | DynamoDB GSI | PK: `GSI2PK` (S), SK: `GSI2SK` (S), projection: ALL |
| WebSocketConnections | DynamoDB Table | PK: `connectionId` (S), billing: PAY_PER_REQUEST, TTL: `ttl` attribute |
| WS-GSI-1 | DynamoDB GSI | PK: `committeeId` (S), projection: ALL |

**CDK Construct**: `aws-cdk-lib/aws-dynamodb.Table`

---

### StorageConstruct → Amazon S3

| Resource | AWS Service | Configuration |
|---|---|---|
| FrontendBucket | S3 Bucket | Block all public access, SSE-S3, versioning enabled, removal: RETAIN (prod) / DESTROY (dev) |
| ROPDocumentsBucket | S3 Bucket | Block all public access, SSE-S3, lifecycle: Glacier after 90 days, enforce SSL policy |
| ExportsBucket | S3 Bucket | Block all public access, SSE-S3, lifecycle: delete after 30 days, enforce SSL policy |

**CDK Construct**: `aws-cdk-lib/aws-s3.Bucket`

---

### NetworkConstruct → CloudFront + API Gateway

| Resource | AWS Service | Configuration |
|---|---|---|
| CloudFront Distribution | CloudFront | Origin: FrontendBucket via OAC, default root: index.html, error pages: 403/404 → index.html, HTTPS required, price class: 100 (dev) / ALL (prod) |
| Response Headers Policy | CloudFront | CSP, HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy |
| REST API | API Gateway REST | Regional endpoint, Cognito authorizer, CORS: CloudFront domain, stage: dev/prod |
| WebSocket API | API Gateway WebSocket | Routes: $connect, $disconnect, $default, stage: dev/prod |

**CDK Constructs**: `aws-cdk-lib/aws-cloudfront.Distribution`, `aws-cdk-lib/aws-apigateway.RestApi`, `aws-cdk-lib/aws-apigatewayv2.WebSocketApi`

---

### SecurityConstruct → IAM

| Resource | AWS Service | Configuration |
|---|---|---|
| LambdaExecutionRole | IAM Role | Trust: lambda.amazonaws.com. Policies: DynamoDB (read/write on MunkeyTable + WebSocketConnections), S3 (read/write on ROP + Exports), CloudWatch Logs (create/put), Cognito (AdminGetUser), Execute API (manage WebSocket connections) |
| BedrockAccessRole | IAM Role | Trust: lambda.amazonaws.com. Policies: Bedrock (InvokeModel on specific models), S3 (read on ROPDocumentsBucket) |

**CDK Construct**: `aws-cdk-lib/aws-iam.Role`, `PolicyStatement`

**IAM Policy Detail — LambdaExecutionRole**:
```
Statement 1 (DynamoDB):
  Actions: dynamodb:GetItem, PutItem, UpdateItem, DeleteItem, Query, BatchGetItem, BatchWriteItem
  Resources: MunkeyTable ARN, MunkeyTable/index/* ARN, WebSocketConnections ARN, WebSocketConnections/index/* ARN

Statement 2 (S3):
  Actions: s3:GetObject, PutObject, DeleteObject, ListBucket
  Resources: ROPDocumentsBucket ARN/*, ExportsBucket ARN/*

Statement 3 (CloudWatch):
  Actions: logs:CreateLogGroup, CreateLogStream, PutLogEvents
  Resources: arn:aws:logs:{region}:{account}:log-group:/aws/lambda/munkey-*

Statement 4 (Cognito):
  Actions: cognito-idp:AdminGetUser
  Resources: UserPool ARN

Statement 5 (WebSocket Management):
  Actions: execute-api:ManageConnections
  Resources: WebSocketApi ARN/prod/POST/@connections/*
```

---

### AIConstruct → Amazon Bedrock

| Resource | AWS Service | Configuration |
|---|---|---|
| Knowledge Base | Bedrock Knowledge Base | Embedding model: Amazon Titan Embeddings, data source: S3 ROPDocumentsBucket, chunking: fixed-size (300 tokens) |
| Model Access | Bedrock Model | Claude 3 Sonnet (or Haiku for cost optimization), invoked via BedrockAccessRole |

**CDK Construct**: `aws-cdk-lib/aws-bedrock.CfnKnowledgeBase` (L1 construct, Bedrock L2 constructs may be available)

**Note**: Bedrock Knowledge Base creation may require manual setup or custom CDK construct depending on CDK version. Fallback: document manual setup steps in build instructions.

---

### MonitoringConstruct → CloudWatch + SNS

| Resource | AWS Service | Configuration |
|---|---|---|
| Log Groups | CloudWatch Log Groups | One per Lambda function, retention: 90 days (prod) / 30 days (dev) |
| Alarms | CloudWatch Alarms | Lambda errors > 5%, API Gateway 5xx > 1%, DynamoDB throttle > 0, Lambda p99 duration > 10s, API Gateway 4xx > 20% |
| Dashboard | CloudWatch Dashboard | Widgets: Lambda metrics, API Gateway metrics, DynamoDB capacity, WebSocket connections |
| Alarm Topic | SNS Topic | Email subscription for alarm notifications |

**CDK Constructs**: `aws-cdk-lib/aws-logs.LogGroup`, `aws-cdk-lib/aws-cloudwatch.Alarm`, `aws-cdk-lib/aws-cloudwatch.Dashboard`, `aws-cdk-lib/aws-sns.Topic`

---

## AWS Service Summary

| AWS Service | Count | Purpose |
|---|---|---|
| Cognito User Pool | 1 | Authentication |
| DynamoDB Table | 2 | Data persistence + WebSocket connections |
| DynamoDB GSI | 3 | Access pattern optimization |
| S3 Bucket | 3 | Frontend hosting, ROP docs, exports |
| CloudFront Distribution | 1 | CDN + security headers |
| API Gateway REST | 1 | CRUD/query endpoints |
| API Gateway WebSocket | 1 | Real-time communication |
| IAM Role | 2 | Lambda execution + Bedrock access |
| Bedrock Knowledge Base | 1 | ROP document indexing |
| CloudWatch Log Group | ~30 | Per-Lambda logging |
| CloudWatch Alarm | 5 | Operational monitoring |
| CloudWatch Dashboard | 1 | Metrics visualization |
| SNS Topic | 1 | Alarm notifications |

**Estimated monthly cost at initial scale (5 conferences, 50 users)**: ~$5-15/month (all pay-per-use services with minimal traffic)
