# NFR Design Patterns — Infrastructure Unit

## Overview
Design patterns applied to the CDK infrastructure to satisfy NFR requirements and SECURITY baseline.

---

## Pattern 1: Secure-by-Default Resource Factory

**NFR Addressed**: SEC-NFR-01 through SEC-NFR-08, SECURITY-01 through SECURITY-07

**Pattern**: Create CDK helper functions/constructs that produce resources with security defaults baked in. No resource is created without encryption, logging, and least-privilege access.

**Implementation**:
```
createSecureTable(props):
  - Encryption: AWS_MANAGED (always)
  - Point-in-time recovery: enabled (always)
  - Billing: PAY_PER_REQUEST (default)
  - Removal policy: RETAIN (prod) / DESTROY (dev)

createSecureBucket(props):
  - Block all public access (always)
  - SSE-S3 encryption (always)
  - Enforce SSL bucket policy (always)
  - Versioning: configurable
  - Lifecycle rules: configurable

createLambdaRole(props):
  - Trust: lambda.amazonaws.com only
  - Policies: explicit actions + explicit resource ARNs only
  - No wildcard actions or resources
  - Separate read/write statements
```

**Benefit**: Impossible to accidentally create an insecure resource. Security is the default, not an afterthought.

---

## Pattern 2: Stack Outputs as Contract

**NFR Addressed**: OPS-NFR-02 (Deployment), SCALE-NFR-02 (Growth Path)

**Pattern**: All resources consumed by the Application unit are exposed as CloudFormation outputs with stable, documented names. The Application unit references these outputs — never hardcoded ARNs or IDs.

**Implementation**:
```
CfnOutput(stack, 'CognitoUserPoolId', value: userPool.userPoolId)
CfnOutput(stack, 'DynamoDBTableName', value: table.tableName)
CfnOutput(stack, 'RestApiEndpoint', value: restApi.url)
...
```

**Benefit**: Clean contract between Infrastructure and Application units. Infrastructure can be refactored (e.g., split into multi-stack) without breaking the Application unit as long as output names remain stable.

---

## Pattern 3: Environment-Aware Configuration

**NFR Addressed**: OPS-NFR-03 (Local Development), COMP-NFR-01 (Environment Separation)

**Pattern**: CDK stack accepts an environment parameter (dev/prod) that adjusts resource configuration:

| Setting | Dev | Prod |
|---|---|---|
| DynamoDB removal policy | DESTROY | RETAIN |
| S3 removal policy | DESTROY | RETAIN |
| CloudFront price class | PRICE_CLASS_100 | PRICE_CLASS_ALL |
| API Gateway throttling | Lower limits | Production limits |
| CloudWatch alarm actions | Disabled | SNS notifications |
| Log retention | 30 days | 90 days |

**Benefit**: Same CDK code for both environments. Dev is cheap and disposable. Prod is durable and monitored.

---

## Pattern 4: Security Headers Response Policy

**NFR Addressed**: SEC-NFR-07, SECURITY-04

**Pattern**: CloudFront response headers policy as a reusable CDK construct that sets all required security headers.

**Implementation**:
```
ResponseHeadersPolicy:
  securityHeaders:
    contentSecurityPolicy: "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' wss://*.execute-api.{region}.amazonaws.com"
    strictTransportSecurity: max-age=31536000; includeSubDomains
    contentTypeOptions: nosniff
    frameOptions: DENY
    referrerPolicy: strict-origin-when-cross-origin
```

**Note**: `unsafe-inline` for style-src is required by MUI 5 (CSS-in-JS). `connect-src` includes WebSocket endpoint for real-time connections.

---

## Pattern 5: Throttling Tiers

**NFR Addressed**: SEC-NFR-08, SECURITY-11

**Pattern**: API Gateway usage plan with different throttling limits per route category:

| Route Category | Burst | Sustained | Rationale |
|---|---|---|---|
| Standard CRUD | 1000 | 500 | Normal operations |
| Real-time (WebSocket) | 2000 | 1000 | Higher for real-time events |
| AI endpoints | 100 | 50 | Expensive Bedrock calls, paid-tier only |
| Auth endpoints | 200 | 100 | Brute-force protection |
| Export (PDF) | 50 | 20 | CPU-intensive generation |

---

## Pattern 6: Alarm-Driven Monitoring

**NFR Addressed**: OPS-NFR-01, SECURITY-14

**Pattern**: CloudWatch alarms with SNS notification for critical operational and security events.

**Alarms**:
| Alarm | Metric | Threshold | Period |
|---|---|---|---|
| Lambda Error Rate | Errors / Invocations | > 5% | 5 min |
| API Gateway 5xx | 5XXError | > 1% | 5 min |
| DynamoDB Throttle | ThrottledRequests | > 0 | 1 min |
| API Gateway 4xx Spike | 4XXError | > 20% | 5 min |
| Lambda Duration | Duration p99 | > 10 sec | 5 min |

**Dashboard Widgets**:
- Lambda invocations, errors, duration (per function)
- API Gateway request count, latency, error rates
- DynamoDB consumed read/write capacity
- WebSocket connection count

---

## Pattern 7: DynamoDB Single-Table Access Pattern Enforcement

**NFR Addressed**: PERF-NFR-01, SCALE-NFR-01

**Pattern**: Single-table design with composite keys (PK/SK) and GSIs. All access patterns documented and enforced through the repository layer.

**Key Design**:
```
PK              | SK              | Entity Type
CONF#id         | CONF#id         | Conference
CONF#id         | COMM#id         | Committee
COMM#id         | DEL#id          | Delegate
COMM#id         | STATE           | DebateState
COMM#id         | MOT#timestamp   | Motion
COMM#id         | RES#id          | Resolution
VOTE#id         | DEL#id          | Vote Record
COMM#id         | LOG#timestamp   | Event Log

GSI1PK          | GSI1SK          | Purpose
PIN#code        | COMM            | Lookup committee by PIN
EMAIL#email     | USER            | Lookup user by email

GSI2PK          | GSI2SK          | Purpose
USER#id         | CONF#id         | List user's conferences
COMM#id         | RES#id          | List resolutions by committee
```

**Benefit**: All queries are O(1) or O(n) partition scans. No table scans. Predictable performance at any scale.
