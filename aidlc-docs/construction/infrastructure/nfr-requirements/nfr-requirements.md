# NFR Requirements — Infrastructure Unit

## Overview
Non-functional requirements for the shared AWS infrastructure. These requirements ensure the infrastructure meets security, performance, availability, and operational standards.

---

## 1. Security (SECURITY Baseline Compliance)

### SEC-NFR-01: Encryption at Rest (SECURITY-01)
- DynamoDB: AWS-managed encryption enabled on all tables
- S3: SSE-S3 encryption on all buckets
- CloudWatch Logs: Default encryption

### SEC-NFR-02: Encryption in Transit (SECURITY-01)
- All API Gateway endpoints: HTTPS only (TLS 1.2+)
- CloudFront: HTTPS required, HTTP → HTTPS redirect
- S3 bucket policies: Deny non-TLS requests
- DynamoDB: SDK uses HTTPS by default

### SEC-NFR-03: Access Logging (SECURITY-02)
- API Gateway REST: Access logging to CloudWatch
- API Gateway WebSocket: Access logging to CloudWatch
- CloudFront: Standard logging enabled
- S3: Server access logging on data buckets

### SEC-NFR-04: Log Retention and Integrity (SECURITY-14)
- All CloudWatch log groups: 90-day minimum retention
- Lambda execution roles: No logs:DeleteLogGroup permission (tamper-evident)
- Log groups created with explicit retention policies

### SEC-NFR-05: Least Privilege IAM (SECURITY-06)
- No wildcard actions (*) in any IAM policy
- No wildcard resources (*) — all ARNs explicit
- Separate roles for general Lambda execution vs Bedrock access
- Trust policies scoped to lambda.amazonaws.com only

### SEC-NFR-06: Network Security (SECURITY-07)
- No public inbound access except CloudFront (HTTPS 443)
- API Gateway: No direct public access to Lambda (only via API Gateway)
- S3: Block all public access on all buckets
- CORS: Restricted to CloudFront domain only

### SEC-NFR-07: Security Headers (SECURITY-04)
- CloudFront response headers policy with all required headers:
  - Content-Security-Policy, Strict-Transport-Security, X-Content-Type-Options, X-Frame-Options, Referrer-Policy

### SEC-NFR-08: Rate Limiting (SECURITY-11)
- API Gateway throttling: 1000 burst / 500 sustained
- Per-route throttling for expensive operations (AI endpoints: 100 burst / 50 sustained)

---

## 2. Performance

### PERF-NFR-01: DynamoDB Latency
- Single-digit millisecond read/write latency (DynamoDB default)
- On-demand billing eliminates capacity throttling at initial scale

### PERF-NFR-02: API Gateway Latency
- API Gateway overhead: < 30ms added latency
- Cold start mitigation: Not applicable at infrastructure level (handled in Application unit)

### PERF-NFR-03: CloudFront Performance
- Global edge caching for static frontend assets
- Cache-Control headers: Long TTL for hashed assets, no-cache for index.html
- Gzip/Brotli compression enabled

---

## 3. Availability

### AVAIL-NFR-01: Target Availability
- 99.9% uptime target (aligned with AWS managed service SLAs)
- DynamoDB: 99.999% availability (multi-AZ by default)
- API Gateway: 99.95% SLA
- CloudFront: 99.9% SLA
- S3: 99.99% availability

### AVAIL-NFR-02: Disaster Recovery
- DynamoDB: Point-in-time recovery enabled (35-day window)
- S3: Versioning enabled on frontend bucket
- Infrastructure-as-code: Full stack reproducible from CDK code

### AVAIL-NFR-03: Graceful Degradation
- If Bedrock is unavailable: Core debate features continue (AI is optional)
- If WebSocket connections drop: Clients auto-reconnect with state sync
- Infrastructure designed so no single resource failure takes down the entire platform

---

## 4. Scalability

### SCALE-NFR-01: Initial Scale
- 5 concurrent conferences, ~50 simultaneous users
- DynamoDB on-demand: Scales automatically with load
- Lambda: Scales automatically (default 1000 concurrent executions per region)
- API Gateway: 10,000 requests/sec default limit

### SCALE-NFR-02: Growth Path
- No infrastructure changes needed to scale to 100x initial load
- DynamoDB on-demand handles traffic spikes without provisioning
- Lambda concurrency can be increased via service quota request
- CloudFront handles global traffic distribution automatically

---

## 5. Operational

### OPS-NFR-01: Monitoring (SECURITY-14)
- CloudWatch alarms for: Lambda errors > 5%, API Gateway 5xx > 1%, DynamoDB throttling > 0
- CloudWatch dashboard with key metrics
- SNS topic for alarm notifications (email)

### OPS-NFR-02: Deployment
- Infrastructure deployed via CDK CLI (`cdk deploy`)
- Idempotent deployments (CloudFormation handles state)
- Rollback: CloudFormation automatic rollback on failure

### OPS-NFR-03: Local Development Support
- DynamoDB Local (Docker) for local testing
- SAM CLI for local Lambda emulation
- Environment variable switching between local and AWS endpoints
- Mock auth middleware for local development

### OPS-NFR-04: Cost Optimization
- All services on pay-per-use pricing (no idle costs)
- S3 lifecycle policies: ROP docs to Glacier after 90 days, exports deleted after 30 days
- DynamoDB TTL on WebSocket connections table
- CloudFront caching reduces origin requests

---

## 6. Compliance

### COMP-NFR-01: SECURITY Baseline
All 15 SECURITY rules enforced as blocking constraints. Infrastructure-relevant rules:
- SECURITY-01: Encryption ✓ (SEC-NFR-01, SEC-NFR-02)
- SECURITY-02: Access logging ✓ (SEC-NFR-03)
- SECURITY-04: Security headers ✓ (SEC-NFR-07)
- SECURITY-06: Least privilege ✓ (SEC-NFR-05)
- SECURITY-07: Network security ✓ (SEC-NFR-06)
- SECURITY-09: Hardening ✓ (no defaults, no public access)
- SECURITY-14: Monitoring/alerting ✓ (OPS-NFR-01, SEC-NFR-04)
