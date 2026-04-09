# Code Summary — Unit 1: Infrastructure

## Generated Files

| File | Purpose |
|---|---|
| `infrastructure/package.json` | NPM dependencies (aws-cdk-lib, constructs, jest, ts-jest, typescript) |
| `infrastructure/tsconfig.json` | TypeScript config (ES2022, strict mode) |
| `infrastructure/cdk.json` | CDK app config (ts-node entry point) |
| `infrastructure/jest.config.js` | Jest config for CDK assertion tests |
| `infrastructure/bin/munkey-infra.ts` | CDK app entry point with environment context |
| `infrastructure/lib/munkey-infra-stack.ts` | Main stack composing 7 constructs + 18 CfnOutputs |
| `infrastructure/lib/constructs/auth-construct.ts` | Cognito User Pool, App Client, Google OAuth IdP |
| `infrastructure/lib/constructs/data-construct.ts` | DynamoDB MunkeyTable (PK/SK + 2 GSIs) + WebSocketConnections (TTL + GSI) |
| `infrastructure/lib/constructs/storage-construct.ts` | 3 S3 buckets (frontend, ROP, exports) with lifecycle rules |
| `infrastructure/lib/constructs/network-construct.ts` | CloudFront (OAC, security headers), REST API (Cognito auth), WebSocket API |
| `infrastructure/lib/constructs/security-construct.ts` | IAM LambdaExecutionRole (5 statements) + BedrockAccessRole |
| `infrastructure/lib/constructs/ai-construct.ts` | Bedrock Knowledge Base + S3 data source |
| `infrastructure/lib/constructs/monitoring-construct.ts` | 5 CloudWatch alarms, dashboard, SNS topic |
| `infrastructure/test/munkey-infra-stack.test.ts` | 18 CDK assertion tests (all passing) |
| `infrastructure/.env.example` | Environment variable template for Application unit |

## Key Design Decisions
- Environment-aware config via CDK context (`--context env=dev|prod`)
- All S3 buckets: block public access, enforce SSL, SSE-S3 encryption
- DynamoDB: PAY_PER_REQUEST, PITR enabled, RETAIN in prod / DESTROY in dev
- CloudFront: security headers policy (CSP, HSTS, X-Frame-Options DENY)
- IAM: least-privilege with explicit actions and resource ARNs
- Bedrock KB: L1 construct (CfnKnowledgeBase) with Titan embeddings
- 18 stack outputs as contract for Application unit consumption
