# Logical Components — Infrastructure Unit

## Overview
The CDK infrastructure is organized into logical component groups within a single stack. Each group is implemented as a CDK construct for encapsulation and reusability.

---

## CDK Stack Structure

```
MunkeyInfraStack (single stack)
  |
  +-- AuthConstruct
  |     +-- Cognito User Pool
  |     +-- Cognito App Client
  |     +-- Google Identity Provider
  |
  +-- DataConstruct
  |     +-- DynamoDB MunkeyTable (primary, single-table)
  |     +-- DynamoDB WebSocketConnections (TTL-enabled)
  |
  +-- StorageConstruct
  |     +-- S3 FrontendBucket (static hosting)
  |     +-- S3 ROPDocumentsBucket (ROP uploads)
  |     +-- S3 ExportsBucket (PDF exports)
  |
  +-- NetworkConstruct
  |     +-- CloudFront Distribution
  |     +-- CloudFront Response Headers Policy (security headers)
  |     +-- CloudFront Origin Access Control (S3)
  |     +-- API Gateway REST API
  |     +-- API Gateway REST Authorizer (Cognito)
  |     +-- API Gateway WebSocket API
  |
  +-- SecurityConstruct
  |     +-- IAM LambdaExecutionRole
  |     +-- IAM BedrockAccessRole
  |     +-- S3 Bucket Policies (enforce SSL)
  |
  +-- AIConstruct
  |     +-- Bedrock Knowledge Base
  |     +-- Bedrock Data Source (S3 ROPDocumentsBucket)
  |
  +-- MonitoringConstruct
  |     +-- CloudWatch Log Groups (per Lambda function)
  |     +-- CloudWatch Alarms (error rate, 5xx, throttling, duration)
  |     +-- CloudWatch Dashboard
  |     +-- SNS Topic (alarm notifications)
  |
  +-- Stack Outputs (18 outputs for Application unit)
```

---

## Construct Details

### AuthConstruct
**Inputs**: Google OAuth client ID/secret (from SSM Parameter Store or CDK context)
**Outputs**: UserPoolId, UserPoolArn, AppClientId
**Dependencies**: None

### DataConstruct
**Inputs**: Environment (dev/prod) for removal policy
**Outputs**: TableName, TableArn, ConnectionsTableName, ConnectionsTableArn
**Dependencies**: None

### StorageConstruct
**Inputs**: Environment for removal policy and lifecycle rules
**Outputs**: FrontendBucketName, ROPBucketName, ROPBucketArn, ExportsBucketName, ExportsBucketArn
**Dependencies**: None

### NetworkConstruct
**Inputs**: FrontendBucket (for CloudFront origin), UserPool (for API Gateway authorizer)
**Outputs**: CloudFrontDistributionId, CloudFrontDomainName, RestApiId, RestApiEndpoint, WebSocketApiId, WebSocketApiEndpoint
**Dependencies**: AuthConstruct, StorageConstruct

### SecurityConstruct
**Inputs**: TableArn, ConnectionsTableArn, ROPBucketArn, ExportsBucketArn, WebSocketApiArn
**Outputs**: LambdaExecutionRoleArn, BedrockAccessRoleArn
**Dependencies**: DataConstruct, StorageConstruct, NetworkConstruct

### AIConstruct
**Inputs**: ROPBucketName, BedrockAccessRoleArn
**Outputs**: KnowledgeBaseId
**Dependencies**: StorageConstruct, SecurityConstruct

### MonitoringConstruct
**Inputs**: RestApiId, WebSocketApiId, environment (for alarm actions)
**Outputs**: None (monitoring is self-contained)
**Dependencies**: NetworkConstruct

---

## Construct Dependency Graph

```
Level 0: AuthConstruct, DataConstruct, StorageConstruct
              |                |              |
              v                v              v
Level 1:          NetworkConstruct
                       |
                       v
Level 2:     SecurityConstruct
                  |         |
                  v         v
Level 3:   AIConstruct  MonitoringConstruct
```

---

## Configuration Management

### Secrets (SSM Parameter Store)
- `/munkey/{env}/google-oauth-client-id` — Google OAuth client ID
- `/munkey/{env}/google-oauth-client-secret` — Google OAuth client secret

### CDK Context Parameters
- `environment`: dev | prod
- `domainName`: (optional) custom domain for CloudFront
- `alarmEmail`: email for SNS alarm notifications

### Environment Variables (generated for Application unit)
The Infrastructure stack generates a `.env` template file with all output values that the Application unit's Lambda functions need:
```
COGNITO_USER_POOL_ID=xxx
COGNITO_CLIENT_ID=xxx
DYNAMODB_TABLE_NAME=xxx
WEBSOCKET_TABLE_NAME=xxx
ROP_BUCKET_NAME=xxx
EXPORTS_BUCKET_NAME=xxx
REST_API_ENDPOINT=xxx
WEBSOCKET_API_ENDPOINT=xxx
BEDROCK_KNOWLEDGE_BASE_ID=xxx
CLOUDFRONT_DOMAIN=xxx
```
