# Infrastructure Design — Unit 2: Application

## Overview
Service-specific infrastructure for the Application unit. Maps Lambda handlers, API Gateway routes, and build/deploy tooling to concrete AWS services. All shared resources (Cognito, DynamoDB, S3, CloudFront, API Gateway definitions) are consumed from Infrastructure unit stack outputs.

---

## Lambda Function Definitions

### Runtime Configuration (all functions)
| Setting | Value | Rationale |
|---|---|---|
| Runtime | Node.js 20.x | Fastest cold start for JS |
| Architecture | arm64 (Graviton2) | 20% cheaper, better performance |
| Memory | 256 MB (default), 512 MB (AI/export) | Right-sized per workload |
| Timeout | 30s (default), 60s (AI), 120s (export) | Bedrock latency, PDF generation |
| Bundler | esbuild (via CDK NodejsFunction) | Tree-shaking, fast builds |
| Tracing | AWS X-Ray (enabled) | Request tracing across services |
| Log format | JSON | Structured logging for CloudWatch Insights |

### Function Groups

#### Auth Functions (3)
| Function | Route | Memory | Timeout | Env Vars |
|---|---|---|---|---|
| munkey-auth-login | POST /api/auth/login | 256 MB | 30s | COGNITO_USER_POOL_ID, COGNITO_CLIENT_ID |
| munkey-auth-register | POST /api/auth/register | 256 MB | 30s | COGNITO_USER_POOL_ID, COGNITO_CLIENT_ID |
| munkey-auth-join | POST /api/auth/join | 256 MB | 30s | DYNAMODB_TABLE_NAME |

#### Conference Functions (5)
| Function | Route | Memory | Timeout |
|---|---|---|---|
| munkey-conf-create | POST /api/conferences | 256 MB | 30s |
| munkey-conf-get | GET /api/conferences/{id} | 256 MB | 30s |
| munkey-conf-update | PUT /api/conferences/{id} | 256 MB | 30s |
| munkey-conf-dashboard | GET /api/conferences/{id}/dashboard | 256 MB | 30s |
| munkey-conf-add-committee | POST /api/conferences/{id}/committees | 256 MB | 30s |

#### Committee/Debate Functions (3)
| Function | Route | Memory | Timeout |
|---|---|---|---|
| munkey-comm-state | GET /api/committees/{id}/state | 256 MB | 30s |
| munkey-comm-transition | POST /api/committees/{id}/transition | 256 MB | 30s |
| munkey-comm-timer | POST /api/committees/{id}/timer | 256 MB | 30s |

#### Speaker Functions (5)
| Function | Route | Memory | Timeout |
|---|---|---|---|
| munkey-speaker-add | POST /api/committees/{id}/speakers | 256 MB | 30s |
| munkey-speaker-remove | DELETE /api/committees/{id}/speakers/{delId} | 256 MB | 30s |
| munkey-speaker-reorder | PUT /api/committees/{id}/speakers/reorder | 256 MB | 30s |
| munkey-speaker-next | POST /api/committees/{id}/speakers/next | 256 MB | 30s |
| munkey-speaker-yield | POST /api/committees/{id}/speakers/yield | 256 MB | 30s |

#### Motion Functions (5)
| Function | Route | Memory | Timeout |
|---|---|---|---|
| munkey-motion-submit | POST /api/committees/{id}/motions | 256 MB | 30s |
| munkey-motion-available | GET /api/committees/{id}/motions/available | 256 MB | 30s |
| munkey-motion-pending | GET /api/committees/{id}/motions/pending | 256 MB | 30s |
| munkey-motion-approve | PUT /api/committees/{id}/motions/{motionId}/approve | 256 MB | 30s |
| munkey-motion-deny | PUT /api/committees/{id}/motions/{motionId}/deny | 256 MB | 30s |

#### Voting Functions (4)
| Function | Route | Memory | Timeout |
|---|---|---|---|
| munkey-vote-initiate | POST /api/committees/{id}/votes | 256 MB | 30s |
| munkey-vote-cast | POST /api/committees/{id}/votes/{voteId}/cast | 256 MB | 30s |
| munkey-vote-close | POST /api/committees/{id}/votes/{voteId}/close | 256 MB | 30s |
| munkey-vote-override | POST /api/committees/{id}/votes/{voteId}/override | 256 MB | 30s |

#### Roll Call Functions (4)
| Function | Route | Memory | Timeout |
|---|---|---|---|
| munkey-rollcall-get | GET /api/committees/{id}/rollcall | 256 MB | 30s |
| munkey-rollcall-update | PUT /api/committees/{id}/rollcall | 256 MB | 30s |
| munkey-rollcall-setall | POST /api/committees/{id}/rollcall/set-all | 256 MB | 30s |
| munkey-rollcall-reset | POST /api/committees/{id}/rollcall/reset | 256 MB | 30s |

#### Resolution Functions (6)
| Function | Route | Memory | Timeout |
|---|---|---|---|
| munkey-res-create | POST /api/committees/{id}/resolutions | 256 MB | 30s |
| munkey-res-update | PUT /api/resolutions/{id} | 256 MB | 30s |
| munkey-res-validate | POST /api/resolutions/{id}/validate | 256 MB | 30s |
| munkey-res-submit | POST /api/resolutions/{id}/submit | 256 MB | 30s |
| munkey-res-approve | PUT /api/resolutions/{id}/approve | 256 MB | 30s |
| munkey-res-amendment | POST /api/resolutions/{id}/amendments | 256 MB | 30s |

#### AI Functions (2)
| Function | Route | Memory | Timeout |
|---|---|---|---|
| munkey-ai-query | POST /api/committees/{id}/ai/query | 512 MB | 60s |
| munkey-ai-script | POST /api/committees/{id}/ai/script | 512 MB | 60s |

#### Export Functions (2)
| Function | Route | Memory | Timeout |
|---|---|---|---|
| munkey-export-log | POST /api/committees/{id}/export/pdf | 512 MB | 120s |
| munkey-export-resolution | POST /api/resolutions/{id}/export/pdf | 512 MB | 120s |

#### Log/Analytics Functions (2)
| Function | Route | Memory | Timeout |
|---|---|---|---|
| munkey-log-get | GET /api/committees/{id}/log | 256 MB | 30s |
| munkey-log-analytics | GET /api/committees/{id}/analytics | 256 MB | 30s |

#### Press Functions (2)
| Function | Route | Memory | Timeout |
|---|---|---|---|
| munkey-press-article | POST /api/committees/{id}/press/articles | 256 MB | 30s |
| munkey-press-breaking | POST /api/committees/{id}/press/breaking-news | 256 MB | 30s |

#### WebSocket Functions (3)
| Function | Route | Memory | Timeout |
|---|---|---|---|
| munkey-ws-connect | $connect | 256 MB | 30s |
| munkey-ws-disconnect | $disconnect | 256 MB | 30s |
| munkey-ws-default | $default | 256 MB | 30s |

**Total: 46 Lambda functions**

---

## API Gateway Route Integrations

### REST API Routes (43 routes)
All routes integrate with Lambda via AWS_PROXY integration. Cognito authorizer attached to all routes except `/api/auth/*` and `/health`.

```
/api
  /auth
    POST /login          → munkey-auth-login (no auth)
    POST /register       → munkey-auth-register (no auth)
    POST /join           → munkey-auth-join (no auth)
  /conferences
    POST /               → munkey-conf-create (admin)
    GET /{id}            → munkey-conf-get (auth)
    PUT /{id}            → munkey-conf-update (admin)
    GET /{id}/dashboard  → munkey-conf-dashboard (admin)
    POST /{id}/committees → munkey-conf-add-committee (admin)
  /committees/{id}
    GET /state           → munkey-comm-state (auth)
    POST /transition     → munkey-comm-transition (chair)
    POST /timer          → munkey-comm-timer (chair)
    POST /speakers       → munkey-speaker-add (delegate)
    DELETE /speakers/{delId} → munkey-speaker-remove (chair)
    PUT /speakers/reorder → munkey-speaker-reorder (chair)
    POST /speakers/next  → munkey-speaker-next (chair)
    POST /speakers/yield → munkey-speaker-yield (delegate)
    POST /motions        → munkey-motion-submit (delegate)
    GET /motions/available → munkey-motion-available (auth)
    GET /motions/pending → munkey-motion-pending (auth)
    PUT /motions/{motionId}/approve → munkey-motion-approve (chair)
    PUT /motions/{motionId}/deny → munkey-motion-deny (chair)
    POST /votes          → munkey-vote-initiate (chair)
    POST /votes/{voteId}/cast → munkey-vote-cast (delegate)
    POST /votes/{voteId}/close → munkey-vote-close (chair)
    POST /votes/{voteId}/override → munkey-vote-override (chair)
    GET /rollcall        → munkey-rollcall-get (auth)
    PUT /rollcall        → munkey-rollcall-update (chair/delegate)
    POST /rollcall/set-all → munkey-rollcall-setall (chair)
    POST /rollcall/reset → munkey-rollcall-reset (chair)
    POST /resolutions    → munkey-res-create (delegate)
    POST /ai/query       → munkey-ai-query (auth, paid)
    POST /ai/script      → munkey-ai-script (chair, paid)
    POST /export/pdf     → munkey-export-log (auth)
    GET /log             → munkey-log-get (auth)
    GET /analytics       → munkey-log-analytics (auth)
    POST /press/articles → munkey-press-article (observer)
    POST /press/breaking-news → munkey-press-breaking (observer)
  /resolutions/{id}
    PUT /                → munkey-res-update (delegate)
    POST /validate       → munkey-res-validate (delegate)
    POST /submit         → munkey-res-submit (delegate)
    PUT /approve         → munkey-res-approve (chair)
    POST /amendments     → munkey-res-amendment (delegate)
    POST /export/pdf     → munkey-export-resolution (auth)
```

### WebSocket API Routes (3 routes)
```
$connect    → munkey-ws-connect (JWT validation in query param)
$disconnect → munkey-ws-disconnect
$default    → munkey-ws-default
```

---

## CDK Stack Structure (Application Unit)

```
MunkeyAppStack (single stack, depends on MunkeyInfraStack outputs)
  |
  +-- LambdaLayerConstruct
  |     +-- Shared dependencies layer (aws-sdk, middy, zod, shared types)
  |
  +-- AuthLambdaConstruct
  |     +-- 3 Lambda functions (NodejsFunction with esbuild)
  |     +-- 3 REST API route integrations
  |
  +-- ConferenceLambdaConstruct
  |     +-- 5 Lambda functions
  |     +-- 5 REST API route integrations
  |
  +-- DebateLambdaConstruct
  |     +-- 3 Lambda functions
  |     +-- 3 REST API route integrations
  |
  +-- SpeakerLambdaConstruct
  |     +-- 5 Lambda functions
  |     +-- 5 REST API route integrations
  |
  +-- MotionLambdaConstruct
  |     +-- 5 Lambda functions
  |     +-- 5 REST API route integrations
  |
  +-- VotingLambdaConstruct
  |     +-- 4 Lambda functions
  |     +-- 4 REST API route integrations
  |
  +-- RollCallLambdaConstruct
  |     +-- 4 Lambda functions
  |     +-- 4 REST API route integrations
  |
  +-- ResolutionLambdaConstruct
  |     +-- 6 Lambda functions
  |     +-- 6 REST API route integrations
  |
  +-- AILambdaConstruct
  |     +-- 2 Lambda functions (512 MB, 60s timeout)
  |     +-- 2 REST API route integrations
  |
  +-- ExportLambdaConstruct
  |     +-- 2 Lambda functions (512 MB, 120s timeout)
  |     +-- 2 REST API route integrations
  |
  +-- LogLambdaConstruct
  |     +-- 2 Lambda functions
  |     +-- 2 REST API route integrations
  |
  +-- PressLambdaConstruct
  |     +-- 2 Lambda functions
  |     +-- 2 REST API route integrations
  |
  +-- WebSocketLambdaConstruct
  |     +-- 3 Lambda functions
  |     +-- 3 WebSocket API route integrations
  |
  +-- FrontendDeployConstruct
        +-- S3 BucketDeployment (upload built React SPA to frontend bucket)
        +-- CloudFront cache invalidation (on deploy)
```

---

## AWS Service Summary (Application Unit)

| AWS Service | Count | Purpose |
|---|---|---|
| Lambda Function | 46 | API handlers + WebSocket handlers |
| API Gateway REST Integration | 43 | Route-to-Lambda mapping |
| API Gateway WebSocket Integration | 3 | $connect, $disconnect, $default |
| Lambda Layer | 1 | Shared dependencies |
| S3 BucketDeployment | 1 | Frontend SPA deployment |
| CloudFront Invalidation | 1 | Cache bust on deploy |

All other AWS services (Cognito, DynamoDB, S3 buckets, CloudFront distribution, API Gateway definitions, IAM roles) are consumed from Infrastructure unit via stack outputs / environment variables.

---

## Estimated Cost Impact (Application Unit)

| Service | Estimated Monthly Cost (initial scale) |
|---|---|
| Lambda (46 functions, minimal invocations) | $0 (free tier: 1M requests/month) |
| Lambda Layer | $0 (included in Lambda pricing) |
| S3 BucketDeployment | $0 (one-time upload) |
| CloudFront Invalidation | $0 (first 1000 free/month) |
| **Total additional** | **~$0/month** (all within free tier at initial scale) |

Combined with Infrastructure unit: ~$5-15/month total.
