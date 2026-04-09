# Code Generation Plan — Unit 1: Infrastructure

## Unit Context
- **Unit**: Infrastructure (shared AWS resources)
- **Technology**: AWS CDK (TypeScript)
- **Code Location**: `infrastructure/` in workspace root
- **Dependencies**: None (this is the foundation unit)
- **Consumed By**: Application unit (via stack outputs)

## Project Structure
```
infrastructure/
  bin/
    munkey-infra.ts              # CDK app entry point
  lib/
    constructs/
      auth-construct.ts          # Cognito User Pool + Google OAuth
      data-construct.ts          # DynamoDB tables + GSIs
      storage-construct.ts       # S3 buckets (frontend, ROP, exports)
      network-construct.ts       # CloudFront + API Gateway REST + WebSocket
      security-construct.ts      # IAM roles + policies
      ai-construct.ts            # Bedrock Knowledge Base
      monitoring-construct.ts    # CloudWatch alarms + dashboard + SNS
    munkey-infra-stack.ts        # Main stack composing all constructs
  test/
    munkey-infra-stack.test.ts   # CDK assertion tests
  cdk.json                       # CDK configuration
  tsconfig.json                  # TypeScript config
  package.json                   # Dependencies
  .env.example                   # Environment variable template for Application unit
```

## Generation Steps

- [x] Step 1: Project scaffolding — Initialize CDK project with package.json, tsconfig.json, cdk.json
- [x] Step 2: AuthConstruct — Cognito User Pool, App Client, Google Identity Provider
- [x] Step 3: DataConstruct — DynamoDB MunkeyTable (PK/SK + 2 GSIs) + WebSocketConnections (TTL + GSI)
- [x] Step 4: StorageConstruct — 3 S3 buckets (frontend, ROP docs, exports) with security policies and lifecycle rules
- [x] Step 5: NetworkConstruct — CloudFront distribution (OAC, security headers, SPA routing) + API Gateway REST (Cognito authorizer, CORS) + API Gateway WebSocket
- [x] Step 6: SecurityConstruct — IAM LambdaExecutionRole (5 policy statements) + BedrockAccessRole
- [x] Step 7: AIConstruct — Bedrock Knowledge Base with S3 data source
- [x] Step 8: MonitoringConstruct — CloudWatch log groups, 5 alarms, dashboard, SNS topic
- [x] Step 9: MunkeyInfraStack — Main stack composing all constructs with environment-aware config + 18 CfnOutputs
- [x] Step 10: CDK app entry point — bin/munkey-infra.ts with environment context
- [x] Step 11: CDK assertion tests — Test security defaults, resource counts, output existence
- [x] Step 12: .env.example — Template for Application unit environment variables
- [x] Step 13: Documentation — Code summary in aidlc-docs

