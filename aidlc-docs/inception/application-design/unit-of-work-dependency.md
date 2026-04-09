# Unit of Work Dependencies — MUN-key.com Platform

## Dependency Matrix

```
                Infrastructure    Application
Infrastructure       -                .
Application          x                -

Legend: x = depends on, . = no dependency, - = self
```

## Dependency Details

### Unit 2: Application → Unit 1: Infrastructure

**Dependency Type**: Build-time + Runtime
**Dependency Strength**: Hard (Application cannot function without Infrastructure)

**Specific Dependencies**:

| Application Needs | Infrastructure Provides |
|---|---|
| User authentication | Cognito User Pool ID, Client ID, Google OAuth config |
| Data persistence | DynamoDB table name(s), GSI definitions |
| Frontend hosting | S3 bucket name, CloudFront distribution URL |
| REST API routing | API Gateway REST API ID, stage, authorizer |
| WebSocket connections | API Gateway WebSocket API ID, stage |
| ROP document storage | S3 bucket name (ROP docs) |
| AI queries | Bedrock model ID, knowledge base ID |
| Lambda execution | IAM role ARNs, environment variables |
| Logging | CloudWatch log group names |
| PDF export storage | S3 bucket name (exports) |

**Integration Method**: 
- CDK/CloudFormation stack outputs → consumed as environment variables by Lambda functions
- Frontend config file generated from infrastructure outputs (Cognito IDs, API endpoints, WebSocket URL)

## Build Order

```
Step 1: Deploy Infrastructure unit
         |
         | (outputs: Cognito IDs, DynamoDB table, S3 buckets, 
         |  API Gateway IDs, IAM roles, Bedrock config)
         v
Step 2: Build & Deploy Application unit
         (consumes infrastructure outputs as env vars / config)
```

## Risk Assessment

- **Low risk**: Simple two-unit dependency chain, no circular dependencies
- **Rollback**: Infrastructure changes can be rolled back independently; Application redeployment is independent
- **Testing**: Infrastructure can be validated with CDK assertions; Application tested against deployed infrastructure
