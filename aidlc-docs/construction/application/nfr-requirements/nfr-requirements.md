# NFR Requirements — Unit 2: Application

## Overview
Non-functional requirements for the full-stack Application unit (React frontend + Lambda backend). Builds on Infrastructure unit's NFR baseline — focuses on application-level concerns.

---

## 1. Security (Application-Level)

### APP-SEC-01: Input Validation (SECURITY-03)
- All user inputs validated on both frontend (immediate feedback) and backend (authoritative)
- Backend validation in service layer before any database operation
- Sanitize all string inputs to prevent XSS (HTML entity encoding)
- Resolution content: sanitize but preserve MUN formatting characters

### APP-SEC-02: Authentication Token Handling (SECURITY-05)
- Access token: stored in memory only (never localStorage)
- Refresh token: httpOnly, secure, sameSite=strict cookie
- Token refresh: automatic before expiry (proactive, not reactive)
- Logout: revoke refresh token server-side, clear all client-side state
- PIN session tokens: short-lived (8 hours), scoped to committee

### APP-SEC-03: Authorization Enforcement (SECURITY-06)
- Every Lambda handler validates JWT and extracts role before processing
- Role-based access enforced at handler level (middleware pattern)
- Chair actions: verify caller is chair of the specific committee
- Admin actions: verify caller is admin of the specific conference
- Delegate actions: verify caller is delegate in the specific committee

### APP-SEC-04: API Input Sanitization (SECURITY-03)
- Request body size limit: 100KB (standard), 5MB (ROP file upload)
- Path/query parameter validation: UUID format for IDs, enum values for types
- Reject unexpected fields in request body (strict schema validation)

### APP-SEC-05: Sensitive Data Protection (SECURITY-08)
- Error responses: never expose stack traces, internal IDs, or infrastructure details
- Logs: mask PII (email addresses logged as `u***@domain.com`)
- AI queries: do not log full question text (log only metadata)

### APP-SEC-06: CORS and Origin Validation (SECURITY-07)
- Lambda handlers validate Origin header matches allowed domains
- WebSocket $connect: validate JWT token in query parameter
- Pre-signed S3 URLs: short expiry (1 hour for downloads, 15 minutes for uploads)

---

## 2. Performance

### APP-PERF-01: Frontend Performance
- Initial page load: < 3 seconds on broadband (target LCP < 2.5s)
- Time-to-interactive: < 5 seconds
- Bundle size: < 500KB gzipped (code-split by route)
- Lazy load: AI components, resolution editor, analytics charts
- Image optimization: WebP format, responsive sizes

### APP-PERF-02: Lambda Cold Start Mitigation
- Runtime: Node.js 20.x (fastest cold start for JS)
- Bundle size per handler: < 5MB (tree-shake dependencies)
- Avoid heavy imports at module level (lazy-load AWS SDK clients)
- Target cold start: < 500ms, warm invocation: < 100ms

### APP-PERF-03: API Response Times
- Standard CRUD operations: < 200ms p95
- Complex queries (dashboard, analytics): < 500ms p95
- AI-powered features: < 10s p95 (Bedrock latency)
- WebSocket message delivery: < 500ms end-to-end

### APP-PERF-04: Real-Time Performance
- Timer sync accuracy: < 100ms drift between participants
- State broadcast latency: < 500ms from action to all participants
- WebSocket reconnection: < 3 seconds
- Fallback detection: < 15 seconds (3 retries × 5s)

### APP-PERF-05: DynamoDB Query Optimization
- All queries use partition key (no table scans)
- GSI queries for reverse lookups only
- Batch operations for bulk reads (roll call, vote results)
- Pagination for large result sets (event log: 50 items per page)

---

## 3. Availability

### APP-AVAIL-01: Graceful Degradation
- AI service unavailable → core debate features continue, AI panel shows "temporarily unavailable"
- WebSocket disconnected → automatic fallback chain (SSE → polling), connection status indicator
- Single Lambda failure → API Gateway returns 500, client retries with exponential backoff
- DynamoDB throttle → SDK automatic retry (3 attempts with exponential backoff)

### APP-AVAIL-02: State Resilience
- Debate state persisted to DynamoDB on every transition (not just in memory)
- Timer state persisted on every start/pause/reset (recoverable after crash)
- Speaker queue persisted on every change
- Client reconnect triggers full state sync from server

### APP-AVAIL-03: Offline Tolerance
- Frontend shows last known state when disconnected
- Queue actions while disconnected: show "reconnecting" status, disable mutations
- Reconnect: full state sync, resolve any conflicts (server wins)

---

## 4. Scalability

### APP-SCALE-01: Frontend Scalability
- Static assets on CloudFront: unlimited concurrent users
- Code splitting by route: only load what's needed
- React Context (not Redux): sufficient for per-committee state scope

### APP-SCALE-02: Backend Scalability
- Lambda per-route: each handler scales independently
- DynamoDB on-demand: no capacity planning
- WebSocket connections: DynamoDB table with TTL for auto-cleanup
- Broadcast fan-out: sequential per-connection POST (sufficient for < 500 connections per committee)

### APP-SCALE-03: Data Growth
- Event log: append-only, paginated reads
- Resolutions: bounded per committee (typically < 20)
- Connections: TTL auto-cleanup (24h)
- Exports: S3 lifecycle deletes after 30 days

---

## 5. Reliability

### APP-REL-01: Error Handling
- All Lambda handlers wrapped in try/catch with structured error responses
- Unhandled errors: log full stack to CloudWatch, return generic 500 to client
- Validation errors: return 400 with field-level error details
- State conflicts: return 409 with current state for client sync

### APP-REL-02: Idempotency
- Vote recording: idempotent (same delegate + same vote = no-op update)
- Motion submission: client-generated UUID prevents duplicates
- State transitions: validate current state before applying (optimistic locking)

### APP-REL-03: Data Consistency
- DynamoDB conditional writes for state transitions (prevent race conditions)
- Vote tallying: atomic counter updates or conditional writes
- Speaker queue: conditional writes to prevent concurrent reorder conflicts

---

## 6. Maintainability

### APP-MAINT-01: Code Organization
- Monorepo with shared types package (frontend + backend reference same interfaces)
- Repository pattern: business logic decoupled from DynamoDB
- Service layer: orchestration logic separated from handler boilerplate
- Frontend: component-per-feature organization

### APP-MAINT-02: Testing Strategy
- Unit tests: business logic (services, validators, state machine guards)
- Integration tests: Lambda handlers with mocked DynamoDB
- Frontend tests: component rendering + user interaction (React Testing Library)
- E2E tests: critical flows (join → debate → vote) — documented in Build & Test

### APP-MAINT-03: Code Quality
- TypeScript strict mode (both frontend and backend)
- ESLint + Prettier for consistent formatting
- Shared types package prevents frontend/backend type drift

---

## 7. Usability

### APP-USAB-01: Accessibility
- Semantic HTML elements for all interactive components
- ARIA labels on custom controls (timers, voting buttons, queue)
- Keyboard navigation for all chair controls
- Color contrast: WCAG AA minimum for all themes
- Screen reader support for timer announcements and vote results

### APP-USAB-02: Responsive Design
- Desktop-first layout with responsive breakpoints
- Mobile: full functionality with touch-optimized controls
- Tablet: sidebar collapsible, dialogs optimized for touch
- Projector mode: large text, high contrast, no controls

### APP-USAB-03: Internationalization
- i18n framework from day one (react-i18next)
- English as default and fallback
- All UI strings externalized to translation files
- RTL support for Arabic and Hebrew locales
- Date/time formatting per locale
