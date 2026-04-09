# Business Logic Model — Infrastructure Unit

## Overview
The Infrastructure unit has no traditional business logic. Its "logic" is the resource provisioning sequence and dependency graph between AWS resources.

---

## Resource Provisioning Dependency Graph

```
Level 0 (No dependencies):
  +-- CognitoUserPool
  +-- DynamoDB MunkeyTable
  +-- DynamoDB WebSocketConnections
  +-- S3 FrontendBucket
  +-- S3 ROPDocumentsBucket
  +-- S3 ExportsBucket
  +-- CloudWatch Log Groups

Level 1 (Depends on Level 0):
  +-- IAM LambdaExecutionRole (needs DynamoDB ARNs, S3 ARNs, CloudWatch ARNs)
  +-- IAM BedrockAccessRole (needs S3 ROPDocumentsBucket ARN)
  +-- CloudFront Distribution (needs S3 FrontendBucket)
  +-- CloudFront Response Headers Policy

Level 2 (Depends on Level 1):
  +-- API Gateway REST API (needs Cognito User Pool for authorizer)
  +-- API Gateway WebSocket API
  +-- Bedrock Knowledge Base (needs S3 ROPDocumentsBucket, IAM BedrockAccessRole)

Level 3 (Depends on Level 2):
  +-- API Gateway REST Authorizer (needs Cognito User Pool)
  +-- API Gateway WebSocket Authorizer Lambda (needs IAM role)
  +-- CloudWatch Alarms (needs API Gateway, Lambda metrics)
  +-- CloudWatch Dashboard (needs all resource metrics)
```

## CDK Stack Organization

### Option A: Single Stack (Recommended for initial scale)
All resources in one CDK stack. Simpler deployment, single CloudFormation stack.
- Pros: Simple, single deploy command, easy cross-resource references
- Cons: Slower deployments as stack grows, blast radius is entire infrastructure

### Option B: Multi-Stack (Future scale)
Split into logical stacks with cross-stack references:
- AuthStack (Cognito)
- DataStack (DynamoDB)
- StorageStack (S3)
- NetworkStack (CloudFront, API Gateway)
- MonitoringStack (CloudWatch)

**Recommendation**: Start with Option A (single stack). Refactor to Option B when deployment times become a concern.

## Outputs (Consumed by Application Unit)

The Infrastructure stack must export these values for the Application unit:

| Output Name | Resource | Used By |
|---|---|---|
| CognitoUserPoolId | Cognito User Pool | AuthService, Frontend config |
| CognitoClientId | Cognito App Client | Frontend config |
| CognitoUserPoolArn | Cognito User Pool | API Gateway authorizer |
| DynamoDBTableName | MunkeyTable | All backend services |
| DynamoDBTableArn | MunkeyTable | IAM policies |
| WebSocketTableName | WebSocketConnections | WebSocketService |
| WebSocketTableArn | WebSocketConnections | IAM policies |
| FrontendBucketName | S3 Frontend | Deployment scripts |
| ROPBucketName | S3 ROP Documents | AIService |
| ExportsBucketName | S3 Exports | ExportService |
| CloudFrontDistributionId | CloudFront | Deployment scripts (invalidation) |
| CloudFrontDomainName | CloudFront | Frontend config, CORS |
| RestApiId | API Gateway REST | Application Lambda integrations |
| RestApiEndpoint | API Gateway REST | Frontend config |
| WebSocketApiId | API Gateway WebSocket | Application Lambda integrations |
| WebSocketApiEndpoint | API Gateway WebSocket | Frontend config |
| LambdaExecutionRoleArn | IAM Role | Application Lambda functions |
| BedrockAccessRoleArn | IAM Role | AI Lambda functions |
| BedrockKnowledgeBaseId | Bedrock KB | AIService |
