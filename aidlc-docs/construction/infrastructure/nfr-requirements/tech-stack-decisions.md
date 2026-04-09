# Tech Stack Decisions — Infrastructure Unit

## IaC Framework

| Option | Decision | Rationale |
|---|---|---|
| AWS CDK (TypeScript) | **Selected** | Type-safe, composable constructs, generates CloudFormation, aligns with JavaScript ecosystem |
| AWS SAM | Rejected | Good for Lambda-focused apps but less flexible for full infrastructure |
| Terraform | Rejected | Multi-cloud not needed, CDK is more expressive for AWS-only |
| Raw CloudFormation | Rejected | Too verbose, no abstraction |

## CDK Stack Strategy

| Option | Decision | Rationale |
|---|---|---|
| Single stack | **Selected (initial)** | Simplest deployment, easy cross-resource references, sufficient for initial scale |
| Multi-stack | Future | Refactor when deployment times exceed 5 minutes or team needs independent deployments |

## DynamoDB Design

| Option | Decision | Rationale |
|---|---|---|
| Single-table design | **Selected** | Fewer tables to manage, efficient for known access patterns, lower cost |
| Multi-table | Rejected | More tables = more management overhead, not needed at this scale |
| On-demand billing | **Selected** | No capacity planning, pay-per-use, handles traffic spikes |
| Provisioned capacity | Rejected | Requires capacity planning, risk of throttling or over-provisioning |

## Authentication

| Option | Decision | Rationale |
|---|---|---|
| Amazon Cognito | **Selected** | Managed service, Google OAuth built-in, JWT tokens, integrates with API Gateway authorizer |
| Auth0 | Rejected | Additional cost, external dependency |
| Custom auth | Rejected | Security risk, maintenance burden |

## CDN & Hosting

| Option | Decision | Rationale |
|---|---|---|
| CloudFront + S3 | **Selected** | Global CDN, low cost, native S3 integration, security headers via response policies |
| Amplify Hosting | Rejected | Less control over CloudFront configuration |

## AI Service

| Option | Decision | Rationale |
|---|---|---|
| Amazon Bedrock | **Selected** | AWS-native, knowledge base for ROP indexing, no data leaves AWS |
| OpenAI API | Rejected | External dependency, data leaves AWS |

## Monitoring

| Option | Decision | Rationale |
|---|---|---|
| CloudWatch native | **Selected** | No additional cost, integrated with all AWS services, sufficient for initial scale |
| Datadog/New Relic | Rejected | Additional cost, not needed at initial scale |

## Local Development

| Tool | Purpose |
|---|---|
| DynamoDB Local (Docker) | Local database for testing |
| SAM CLI | Local Lambda + API Gateway emulation |
| Mock auth middleware | Bypass Cognito locally |
| ws (Node.js) | Local WebSocket server |
| Environment variables | Switch between local and AWS endpoints |
