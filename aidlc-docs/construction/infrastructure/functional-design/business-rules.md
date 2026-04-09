# Business Rules — Infrastructure Unit

## Overview
Infrastructure "business rules" are the configuration constraints and policies that must be enforced across all provisioned resources.

---

## Rule INF-01: Encryption at Rest
All data stores must have encryption at rest enabled:
- DynamoDB: AWS-managed encryption (default)
- S3: SSE-S3 encryption on all buckets
- CloudWatch Logs: Encrypted by default

## Rule INF-02: Encryption in Transit
All data in transit must use TLS 1.2+:
- CloudFront: HTTPS required, HTTP redirected
- API Gateway: HTTPS only (no HTTP endpoints)
- DynamoDB: SDK uses HTTPS by default
- S3: Bucket policy denies non-HTTPS requests

## Rule INF-03: No Public Access to Storage
- All S3 buckets: Block all public access
- Frontend served exclusively via CloudFront OAC
- ROP and Export buckets: Lambda-only access via IAM

## Rule INF-04: Least Privilege IAM
- Lambda roles scoped to specific table ARNs and bucket ARNs
- No wildcard actions (*)
- No wildcard resources (*) — all ARNs explicit
- Separate roles for general Lambda execution vs Bedrock access
- Read/write permissions separated where possible

## Rule INF-05: Access Logging
- API Gateway REST: Access logging enabled to CloudWatch
- API Gateway WebSocket: Access logging enabled to CloudWatch
- CloudFront: Standard logging enabled
- S3: Server access logging on ROPDocumentsBucket and ExportsBucket

## Rule INF-06: Log Retention
- All CloudWatch log groups: 90-day minimum retention
- Lambda functions cannot delete their own log groups (no logs:DeleteLogGroup in execution role)

## Rule INF-07: Monitoring and Alerting
- CloudWatch alarms for: Lambda errors, API Gateway 5xx, DynamoDB throttling
- Dashboard with key operational metrics
- Alarm notifications via SNS (email to admin)

## Rule INF-08: CORS Restriction
- API Gateway CORS: Allow only the CloudFront distribution domain
- No wildcard origins on authenticated endpoints

## Rule INF-09: Rate Limiting
- API Gateway throttling: 1000 burst / 500 sustained (adjustable)
- Per-route throttling for expensive operations (AI queries: lower limit)

## Rule INF-10: Security Headers
CloudFront response headers policy must set:
- Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' (MUI requires inline styles)
- Strict-Transport-Security: max-age=31536000; includeSubDomains
- X-Content-Type-Options: nosniff
- X-Frame-Options: DENY
- Referrer-Policy: strict-origin-when-cross-origin

## Rule INF-11: DynamoDB Design
- Pay-per-request billing (no capacity planning needed at initial scale)
- Point-in-time recovery enabled on primary table
- TTL enabled on WebSocketConnections table for stale connection cleanup
- GSIs designed for all identified access patterns

## Rule INF-12: Environment Separation
- Separate stages (dev, prod) for API Gateway
- Environment-specific configuration via CDK context or SSM parameters
- No hardcoded credentials in any IaC template
