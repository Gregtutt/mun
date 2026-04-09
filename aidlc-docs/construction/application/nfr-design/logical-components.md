# Logical Components — Unit 2: Application

## Overview
Application-level logical components, their responsibilities, and how they map to the NFR design patterns.

---

## Monorepo Package Structure

```
munkey/
  package.json                    # npm workspaces root
  packages/
    shared/                       # @munkey/shared
    frontend/                     # @munkey/frontend
    backend/                      # @munkey/backend
  infrastructure/                 # CDK (already built in Unit 1)
```

---

## Package: @munkey/shared

**Purpose**: Single source of truth for types, constants, and shared logic.

### Components

| Component | Path | Responsibility |
|---|---|---|
| Domain Types | `src/types/` | All TypeScript interfaces (User, Conference, Committee, Delegate, DebateState, Motion, Vote, Resolution, etc.) |
| Constants | `src/constants/` | Debate stages, motion types, preambulatory/operative phrase lists, country database JSON |
| Resolution Validator | `src/validators/resolution-validator.ts` | Deterministic validation algorithm (runs on frontend + backend identically) |
| Resolution Formatter | `src/validators/resolution-formatter.ts` | Auto-formatter (moderate: spacing, indentation, numbering, clause-ending punctuation) |
| Quorum Calculator | `src/utils/quorum.ts` | `calculateQuorum(total, present, presentAndVoting) → { met, threshold, count }` |
| Majority Calculator | `src/utils/majority.ts` | `calculateMajority(yes, no, rule) → { passed, required, total }` |
| Motion Rules | `src/utils/motion-rules.ts` | `getAvailableMotions(stage) → MotionType[]` |

---

## Package: @munkey/frontend

**Purpose**: React SPA with MUI 5, XState, and real-time connectivity.

### Layer Architecture

```
Pages (route-level components)
  |
  +-- Feature Components (FC-1 through FC-14)
       |
       +-- React Contexts (Auth, Debate, RealTime, I18n, Theme)
            |
            +-- Hooks (useDebate, useTimer, useSpeakers, useVoting, useRealTime)
                 |
                 +-- API Client (typed fetch wrapper)
                      |
                      +-- @munkey/shared (types, validators, constants)
```

### Key Frontend Components

| Component | Pattern Applied | NFR Addressed |
|---|---|---|
| RealTimeProvider | Progressive Connection Fallback (P4) | APP-PERF-04, APP-AVAIL-01 |
| TimerSystem | Hybrid Timer Sync (P3) | APP-PERF-04 |
| DebateProvider (XState) | Structured Event Broadcasting (P7) | APP-AVAIL-02 |
| AIAssistant | Tier-Gated Feature Access (P8) | APP-SEC-03 |
| ResolutionEditor | Shared Validator (P6) | APP-MAINT-01 |
| Route Splitting | Code-Split Lazy Loading (P5) | APP-PERF-01 |
| All Components | MUI 5 Theme + a11y | APP-USAB-01, APP-USAB-02 |

### API Client

```typescript
// Typed fetch wrapper with auth token injection
class ApiClient {
  async get<T>(path: string): Promise<T>;
  async post<T>(path: string, body: unknown): Promise<T>;
  async put<T>(path: string, body: unknown): Promise<T>;
  async delete(path: string): Promise<void>;
  // Automatically:
  //   - Injects Authorization header from AuthContext
  //   - Parses JSON response
  //   - Handles 401 → redirect to login
  //   - Handles errors → throw typed ApiError
  //   - Retries on 429 with exponential backoff
}
```

### i18n Setup

```
src/i18n/
  config.ts                # react-i18next initialization
  locales/
    en/
      common.json          # shared UI strings
      debate.json          # debate-specific strings
      motions.json         # motion types and labels
      resolutions.json     # resolution editor strings
    fr/                    # French (future)
    es/                    # Spanish (future)
    ar/                    # Arabic (future, RTL)
```

---

## Package: @munkey/backend

**Purpose**: Lambda handlers, service layer, repository layer.

### Layer Architecture

```
Lambda Handlers (one per API route)
  |
  +-- Middy Middleware Stack (P1: auth, validation, error handling, CORS)
       |
       +-- Service Layer (business logic orchestration)
            |
            +-- Repository Layer (P2: DynamoDB adapter)
                 |
                 +-- @munkey/shared (types, validators, constants)
```

### Handler Organization

```
src/
  handlers/
    auth/
      login.ts                    # POST /api/auth/login
      register.ts                 # POST /api/auth/register
      join.ts                     # POST /api/auth/join (PIN)
    conferences/
      create.ts                   # POST /api/conferences
      get.ts                      # GET /api/conferences/:id
      update.ts                   # PUT /api/conferences/:id
      dashboard.ts                # GET /api/conferences/:id/dashboard
      addCommittee.ts             # POST /api/conferences/:id/committees
    committees/
      getState.ts                 # GET /api/committees/:id/state
      transition.ts               # POST /api/committees/:id/transition
      timer.ts                    # POST /api/committees/:id/timer
    speakers/
      add.ts                      # POST /api/committees/:id/speakers
      remove.ts                   # DELETE /api/committees/:id/speakers/:delId
      reorder.ts                  # PUT /api/committees/:id/speakers/reorder
      next.ts                     # POST /api/committees/:id/speakers/next
      yield.ts                    # POST /api/committees/:id/speakers/yield
    motions/
      submit.ts                   # POST /api/committees/:id/motions
      available.ts                # GET /api/committees/:id/motions/available
      pending.ts                  # GET /api/committees/:id/motions/pending
      approve.ts                  # PUT /api/committees/:id/motions/:motionId/approve
      deny.ts                     # PUT /api/committees/:id/motions/:motionId/deny
    voting/
      initiate.ts                 # POST /api/committees/:id/votes
      cast.ts                     # POST /api/committees/:id/votes/:voteId/cast
      close.ts                    # POST /api/committees/:id/votes/:voteId/close
      override.ts                 # POST /api/committees/:id/votes/:voteId/override
    rollcall/
      get.ts                      # GET /api/committees/:id/rollcall
      update.ts                   # PUT /api/committees/:id/rollcall
      setAll.ts                   # POST /api/committees/:id/rollcall/set-all
      reset.ts                    # POST /api/committees/:id/rollcall/reset
    resolutions/
      create.ts                   # POST /api/committees/:id/resolutions
      update.ts                   # PUT /api/resolutions/:id
      validate.ts                 # POST /api/resolutions/:id/validate
      submit.ts                   # POST /api/resolutions/:id/submit
      approve.ts                  # PUT /api/resolutions/:id/approve
      amendment.ts                # POST /api/resolutions/:id/amendments
    ai/
      query.ts                    # POST /api/committees/:id/ai/query
      script.ts                   # POST /api/committees/:id/ai/script
    export/
      debateLog.ts                # POST /api/committees/:id/export/pdf
      resolution.ts               # POST /api/resolutions/:id/export/pdf
    log/
      get.ts                      # GET /api/committees/:id/log
      analytics.ts                # GET /api/committees/:id/analytics
    press/
      submitArticle.ts            # POST /api/committees/:id/press/articles
      submitBreakingNews.ts       # POST /api/committees/:id/press/breaking-news
    websocket/
      connect.ts                  # $connect route handler
      disconnect.ts               # $disconnect route handler
      default.ts                  # $default route handler

### Service Layer

| Service | Dependencies | Pattern |
|---|---|---|
| AuthService | Cognito SDK, DelegateRepo, CommitteeRepo | P1 (middleware auth) |
| ConferenceService | ConferenceRepo, CommitteeRepo | P2 (repository) |
| DebateService | DebateStateRepo, WebSocketService, EventLogRepo | P2, P7 (conditional writes + broadcast) |
| RollCallService | DelegateRepo, @munkey/shared quorum calc | P6 (shared logic) |
| SpeakerService | DebateStateRepo, WebSocketService | P3 (timer sync), P7 |
| MotionService | MotionRepo, @munkey/shared motion rules | P6 (shared logic) |
| VotingService | VoteRepo, DelegateRepo, @munkey/shared majority calc | P6, P7 |
| ResolutionService | ResolutionRepo, @munkey/shared validator | P6 (shared validator) |
| AIService | Bedrock SDK, MonetizationService | P8 (tier gate) |
| WebSocketService | ConnectionRepo, API Gateway Management API | P4, P7 (broadcast) |
| ExportService | EventLogRepo, @react-pdf/renderer, S3 SDK | — |
| NotificationService | WebSocketService | P7 |
| MonetizationService | AuthContext (JWT claims) | P8 |
| I18nService | S3 (translation files) | — |

### Repository Layer

| Repository | DynamoDB Table | Key Pattern | Conditional Writes |
|---|---|---|---|
| ConferenceRepo | MunkeyTable | PK: CONF#id, SK: CONF#id | No (admin-only, low contention) |
| CommitteeRepo | MunkeyTable | PK: CONF#confId, SK: COMM#commId | No |
| DelegateRepo | MunkeyTable | PK: COMM#commId, SK: DEL#delId | Yes (attendance updates) |
| DebateStateRepo | MunkeyTable | PK: COMM#commId, SK: STATE | Yes (stage transitions) |
| ResolutionRepo | MunkeyTable | PK: COMM#commId, SK: RES#resId | Yes (status transitions) |
| VoteRepo | MunkeyTable | PK: VOTE#voteId, SK: DEL#delId | Yes (idempotent vote cast) |
| MotionRepo | MunkeyTable | PK: COMM#commId, SK: MOT#ts | No (append-only) |
| EventLogRepo | MunkeyTable | PK: COMM#commId, SK: LOG#ts | No (append-only) |
| ConnectionRepo | WebSocketConnections | PK: connectionId | No (TTL auto-cleanup) |

### Middleware Components

| Middleware | Type | Responsibility |
|---|---|---|
| authMiddleware | Middy plugin | JWT validation, role extraction, attach to event |
| inputValidator | Middy plugin | Zod schema validation per handler |
| tierGate | Middy plugin | Check tier for paid features (P8) |
| corsMiddleware | Middy plugin | Set CORS headers (allowed origins from env) |
| errorHandler | Middy plugin | Catch errors, format response, mask PII |
| roleGuard | Middy plugin | Verify caller has required role for the committee |

---

## Dependency Graph

```
@munkey/shared (no dependencies)
       |
       +---> @munkey/frontend (depends on shared)
       |
       +---> @munkey/backend (depends on shared)
                  |
                  +---> infrastructure/ (CDK, Unit 1 — consumed via env vars)
```

---

## Configuration Management

### Environment Variables (Backend Lambda)
Injected from Infrastructure unit stack outputs:
```
COGNITO_USER_POOL_ID        — from CfnOutput
COGNITO_CLIENT_ID           — from CfnOutput
DYNAMODB_TABLE_NAME         — from CfnOutput
WEBSOCKET_TABLE_NAME        — from CfnOutput
ROP_BUCKET_NAME             — from CfnOutput
EXPORTS_BUCKET_NAME         — from CfnOutput
WEBSOCKET_API_ENDPOINT      — from CfnOutput
BEDROCK_KNOWLEDGE_BASE_ID   — from CfnOutput
CLOUDFRONT_DOMAIN           — from CfnOutput
ENVIRONMENT                 — dev | prod
```

### Environment Variables (Frontend)
Injected at build time via Vite `.env`:
```
VITE_COGNITO_USER_POOL_ID
VITE_COGNITO_CLIENT_ID
VITE_COGNITO_DOMAIN
VITE_REST_API_ENDPOINT
VITE_WEBSOCKET_API_ENDPOINT
VITE_CLOUDFRONT_DOMAIN
VITE_ENVIRONMENT
```

### Local Development
```
VITE_REST_API_ENDPOINT=http://localhost:3001
VITE_WEBSOCKET_API_ENDPOINT=ws://localhost:3002
VITE_AUTH_MODE=local
DYNAMODB_ENDPOINT=http://localhost:8000
```
