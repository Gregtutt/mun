# Domain Entities — Infrastructure Unit

## Overview
The Infrastructure unit provisions shared AWS resources. "Domain entities" here are the AWS resource definitions and their configurations.

---

## Entity: CognitoUserPool
**Purpose**: User authentication and identity management
- User Pool with email and Google OAuth providers
- App Client for the React SPA (public client, no secret)
- Google Identity Provider configuration
- Password policy: minimum 8 characters, require uppercase, lowercase, numbers
- Email verification enabled
- Custom attributes: role (admin/chair/delegate/observer)

## Entity: DynamoDBTables
**Purpose**: All application data persistence (single-table or multi-table design)

### Primary Table: MunkeyTable
- **Partition Key**: PK (String)
- **Sort Key**: SK (String)
- **GSI-1**: GSI1PK (String) / GSI1SK (String) — for reverse lookups
- **GSI-2**: GSI2PK (String) / GSI2SK (String) — for additional access patterns
- **Billing**: Pay-per-request (on-demand) for initial scale
- **Encryption**: AWS-managed key (encryption at rest)
- **Point-in-time recovery**: Enabled

### Connection Table: WebSocketConnections
- **Partition Key**: connectionId (String)
- **GSI-1**: committeeId (String) — for broadcasting to all connections in a committee
- **TTL**: enabled (auto-cleanup stale connections)
- **Billing**: Pay-per-request

### Access Patterns (Primary Table)
| Access Pattern | PK | SK | GSI |
|---|---|---|---|
| Get conference by ID | CONF#confId | CONF#confId | — |
| List committees by conference | CONF#confId | COMM#commId | — |
| Get committee by PIN | — | — | GSI1: PIN#pin / COMM |
| Get delegate by committee | COMM#commId | DEL#delId | — |
| Get debate state | COMM#commId | STATE | — |
| List motions by committee | COMM#commId | MOT#timestamp | — |
| Get resolution by ID | COMM#commId | RES#resId | — |
| List votes by vote session | VOTE#voteId | DEL#delId | — |
| List events by committee | COMM#commId | LOG#timestamp | — |
| Get user conferences | — | — | GSI2: USER#userId / CONF#confId |

## Entity: S3Buckets

### FrontendBucket
- **Purpose**: Host React SPA static files
- **Public access**: Blocked (served via CloudFront OAC)
- **Encryption**: S3-managed (SSE-S3)
- **Versioning**: Enabled

### ROPDocumentsBucket
- **Purpose**: Store uploaded ROP PDF/DOCX files
- **Public access**: Blocked
- **Encryption**: S3-managed (SSE-S3)
- **Lifecycle**: Move to Glacier after 90 days (cost optimization)
- **Access**: Lambda functions only (via IAM role)

### ExportsBucket
- **Purpose**: Store generated PDF exports (debate logs, resolutions)
- **Public access**: Blocked
- **Encryption**: S3-managed (SSE-S3)
- **Lifecycle**: Delete after 30 days (temporary exports)
- **Access**: Lambda functions generate, pre-signed URLs for download

## Entity: CloudFrontDistribution
- **Origin**: FrontendBucket (S3 OAC)
- **Default root object**: index.html
- **Error pages**: 403/404 → index.html (SPA routing)
- **HTTPS**: Required (redirect HTTP to HTTPS)
- **Cache policy**: CachingOptimized for static assets, CachingDisabled for index.html
- **Security headers**: Content-Security-Policy, Strict-Transport-Security, X-Content-Type-Options, X-Frame-Options, Referrer-Policy (via CloudFront response headers policy)

## Entity: APIGatewayREST
- **Purpose**: REST API for all CRUD and query operations
- **Authorizer**: Cognito User Pool authorizer (JWT validation)
- **CORS**: Restricted to CloudFront domain origin
- **Throttling**: 1000 requests/sec burst, 500 sustained (initial)
- **Stages**: dev, prod
- **Access logging**: Enabled to CloudWatch

## Entity: APIGatewayWebSocket
- **Purpose**: Real-time bidirectional communication for debate state sync
- **Routes**: $connect, $disconnect, $default
- **Authorizer**: Custom Lambda authorizer (validate JWT on $connect)
- **Stages**: dev, prod
- **Connection management**: DynamoDB WebSocketConnections table

## Entity: IAMRoles

### LambdaExecutionRole
- **Trust**: lambda.amazonaws.com
- **Policies**:
  - DynamoDB: Read/Write on MunkeyTable and WebSocketConnections
  - S3: Read/Write on ROPDocumentsBucket and ExportsBucket
  - CloudWatch Logs: CreateLogGroup, CreateLogStream, PutLogEvents
  - Cognito: AdminGetUser (for role lookups)
  - Execute API: For WebSocket management API (post to connections)

### BedrockAccessRole
- **Trust**: lambda.amazonaws.com
- **Policies**:
  - Bedrock: InvokeModel on specific model IDs
  - S3: Read on ROPDocumentsBucket (for RAG context)

## Entity: BedrockConfiguration
- **Model**: Claude (via Bedrock) or Amazon Titan — configurable
- **Knowledge Base**: Configured per conference for ROP document indexing
- **Data source**: S3 ROPDocumentsBucket (per-conference prefix)

## Entity: CloudWatchResources
- **Log Groups**: One per Lambda function, 90-day retention
- **Alarms**: 
  - Lambda error rate > 5% (5-minute period)
  - API Gateway 5xx rate > 1%
  - DynamoDB throttled requests > 0
- **Dashboard**: Key metrics (invocations, errors, latency, DynamoDB consumed capacity)
