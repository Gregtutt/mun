# NFR Design Patterns — Unit 2: Application

## Overview
Design patterns applied to the Application unit to satisfy NFR requirements. Organized by concern area.

---

## Pattern 1: Middy Middleware Stack

**NFR Addressed**: APP-SEC-01, APP-SEC-03, APP-SEC-04, APP-SEC-05, APP-REL-01

**Pattern**: Every Lambda handler is wrapped in a composable Middy middleware stack that handles cross-cutting concerns before business logic executes.

**Middleware Chain (order matters)**:
```
1. httpJsonBodyParser     — parse JSON body
2. httpHeaderNormalizer   — normalize header casing
3. authMiddleware         — validate JWT, extract user/role, attach to event
4. inputValidator         — validate request body against Zod schema
5. corsMiddleware         — set CORS headers
6. [handler logic]        — business logic
7. errorHandler           — catch errors, format response, mask PII
8. httpResponseSerializer — serialize response body
```

**Auth Middleware Detail**:
- Extract `Authorization: Bearer <token>` header
- Validate JWT signature against Cognito JWKS (cached)
- Extract `sub`, `email`, `custom:role`, tier from claims
- Attach `event.auth = { userId, email, role, tier }` for handler use
- PIN session tokens: validate separately, attach `event.auth = { delegateId, committeeId, role: 'delegate', sessionScoped: true }`

**Error Handler Detail**:
- Catch all errors, classify by type
- ValidationError → 400 with field-level details
- AuthError → 401
- ForbiddenError → 403
- NotFoundError → 404
- ConflictError → 409 with current state
- Unhandled → 500 with generic message, log full stack to CloudWatch
- Mask PII in error details (email → `u***@domain.com`)

**Benefit**: Consistent security, validation, and error handling across all 30+ Lambda handlers without code duplication.

---

## Pattern 2: Repository Pattern with DynamoDB Adapter

**NFR Addressed**: APP-MAINT-01, APP-PERF-05, APP-REL-03

**Pattern**: Business logic calls repository interfaces. DynamoDB-specific implementation handles key construction, marshalling, and conditional writes.

**Structure**:
```
services/
  ConferenceService.ts    → uses ConferenceRepository (interface)
  DebateService.ts        → uses DebateStateRepository (interface)

repositories/
  interfaces/
    ConferenceRepository.ts   — interface with CRUD methods
    DebateStateRepository.ts  — interface with get/save
  dynamodb/
    DynamoConferenceRepo.ts   — DynamoDB implementation
    DynamoDebateStateRepo.ts  — DynamoDB implementation
    helpers/
      keyBuilder.ts           — PK/SK construction helpers
      marshaller.ts           — entity ↔ DynamoDB item conversion
```

**Key Builder Pattern**:
```typescript
// Centralized key construction — single source of truth for PK/SK patterns
const Keys = {
  conference: (id: string) => ({ PK: `CONF#${id}`, SK: `CONF#${id}` }),
  committee: (confId: string, commId: string) => ({ PK: `CONF#${confId}`, SK: `COMM#${commId}` }),
  delegate: (commId: string, delId: string) => ({ PK: `COMM#${commId}`, SK: `DEL#${delId}` }),
  debateState: (commId: string) => ({ PK: `COMM#${commId}`, SK: 'STATE' }),
  // ... all patterns from domain entities
};
```

**Conditional Writes for State Transitions**:
```typescript
// Optimistic locking: only update if current stage matches expected
await dynamodb.update({
  Key: Keys.debateState(committeeId),
  UpdateExpression: 'SET stage = :new, updatedAt = :now',
  ConditionExpression: 'stage = :expected',
  ExpressionAttributeValues: {
    ':new': newStage,
    ':expected': currentStage,
    ':now': new Date().toISOString(),
  },
});
```

**Benefit**: Business logic is DynamoDB-agnostic. Migration to RDS requires rewriting only the `dynamodb/` implementations. Conditional writes prevent race conditions on state transitions.

---

## Pattern 3: Hybrid Timer Synchronization

**NFR Addressed**: APP-PERF-04, APP-AVAIL-02

**Pattern**: Server is the source of truth for timer state, but clients calculate remaining time locally to avoid per-second WebSocket traffic.

**Flow**:
```
Chair clicks "Start Timer"
  → POST /api/committees/:id/timer { action: 'start', type: 'speech', duration: 90 }
  → Lambda: save { status: 'running', startedAt: Date.now(), durationSeconds: 90 } to DynamoDB
  → WebSocket broadcast: { event: 'timer_update', payload: timerState }
  → All clients receive broadcast
  → Each client calculates: remaining = duration - (now - startedAt)
  → Each client runs local requestAnimationFrame countdown
  → No per-second WebSocket messages

Chair clicks "Pause"
  → POST /api/committees/:id/timer { action: 'pause', type: 'speech' }
  → Lambda: calculate remaining = duration - (now - startedAt)
  → Save { status: 'paused', pausedRemainingSeconds: remaining }
  → Broadcast new state
  → Clients stop local countdown, display pausedRemainingSeconds

Chair clicks "Resume"
  → Lambda: save { status: 'running', startedAt: Date.now(), durationSeconds: pausedRemainingSeconds }
  → Broadcast, clients resume local countdown
```

**Drift Mitigation**: On each timer_update broadcast, clients recalibrate their local countdown against the server timestamp. Maximum drift: ~100ms (network latency).

**Benefit**: Real-time timer display with < 100ms accuracy, zero per-second WebSocket traffic.

---

## Pattern 4: Progressive Connection Fallback

**NFR Addressed**: APP-PERF-04, APP-AVAIL-01, APP-AVAIL-03

**Pattern**: Three-tier connection strategy with automatic fallback and promotion.

**Implementation**:
```
Tier 1: WebSocket (primary)
  → Connect to wss://{endpoint}?token={jwt}&committeeId={id}
  → On success: subscribe to all events
  → On failure: retry 3 times, 5-second intervals
  → After 3 failures: fall to Tier 2

Tier 2: SSE (first fallback)
  → Connect to GET /api/committees/:id/events (EventSource)
  → Server holds connection, pushes events as text/event-stream
  → On failure: fall to Tier 3

Tier 3: Polling (last resort)
  → GET /api/committees/:id/state every 30 seconds
  → Compare with local state, apply diff
  → Always works (standard HTTP)

Promotion: periodically attempt to upgrade back to higher tier
  → Every 60 seconds, try WebSocket reconnect
  → If successful, close SSE/polling, switch to WebSocket
```

**Connection Status UI**:
- Green dot: WebSocket connected
- Yellow dot: SSE or polling active (degraded)
- Red dot: all connections failed (offline mode)

**State Sync on Reconnect**: GET full debate state from REST API, overwrite local state (server wins).

---

## Pattern 5: Code-Split Lazy Loading

**NFR Addressed**: APP-PERF-01, APP-SCALE-01

**Pattern**: Route-based code splitting with React.lazy() for heavy components.

**Split Points**:
```
Core bundle (always loaded):
  - AuthModule, Navbar, routing, AuthContext, ThemeContext

Route-level splits:
  - /dashboard → UserDashboard chunk
  - /conference/:id → ConferenceDashboard chunk
  - /committee/:id/chair → ChairDashboard chunk (largest)
  - /committee/:id/delegate → DelegateView chunk
  - /committee/:id/observer → ObserverView chunk

Component-level lazy loads (within chunks):
  - ResolutionEditor (heavy: validation algorithm + formatting)
  - AIAssistant (only for paid tier)
  - DebateLog + Recharts (analytics charts)
  - @react-pdf/renderer (PDF export)
```

**Loading States**: React Suspense with MUI Skeleton placeholders per component.

**Benefit**: Initial bundle < 200KB gzipped. Full chair dashboard loads on demand (~300KB additional).

---

## Pattern 6: Shared Types Package

**NFR Addressed**: APP-MAINT-01, APP-MAINT-03

**Pattern**: npm workspace with a shared `types` package referenced by both frontend and backend.

**Monorepo Structure**:
```
munkey/
  package.json              # npm workspaces root
  packages/
    shared/                 # @munkey/shared
      src/
        types/              # All domain entity interfaces
        constants/          # Shared constants (motion types, stages, phrases)
        validators/         # Shared validation logic (resolution validator)
      package.json
    frontend/               # @munkey/frontend
      src/
      package.json          # depends on @munkey/shared
    backend/                # @munkey/backend
      src/
      package.json          # depends on @munkey/shared
```

**What's Shared**:
- All TypeScript interfaces from domain-entities.md
- Resolution validation algorithm (runs on both client and server)
- Constants: debate stages, motion types, preambulatory/operative phrases, country list
- Utility functions: quorum calculation, majority calculation

**Benefit**: Single source of truth for types. Frontend and backend can never drift. Validation runs identically on both sides.

---

## Pattern 7: Structured Event Broadcasting

**NFR Addressed**: APP-PERF-04, APP-REL-02, APP-AVAIL-02

**Pattern**: All state changes follow a consistent broadcast pipeline.

**Pipeline**:
```
Service Layer (business logic)
  → Validate + execute state change
  → Persist to DynamoDB (conditional write)
  → If write succeeds:
    → Append to event log (high-level events only)
    → Broadcast via WebSocketService
  → If write fails (ConditionalCheckFailedException):
    → Return 409 Conflict with current state
    → Client syncs from server
```

**Broadcast Implementation**:
```typescript
async broadcastToCommittee(committeeId: string, event: ServerEvent): Promise<void> {
  const connections = await connectionRepo.findByCommitteeId(committeeId);
  const postCalls = connections.map(async (conn) => {
    try {
      await apiGatewayManagement.postToConnection({
        ConnectionId: conn.connectionId,
        Data: JSON.stringify(event),
      });
    } catch (err) {
      if (err.statusCode === 410) {
        // Stale connection — clean up
        await connectionRepo.delete(conn.connectionId);
      }
    }
  });
  await Promise.allSettled(postCalls); // Don't fail if some connections are stale
}
```

**Benefit**: Consistent state propagation. Stale connections auto-cleaned. Conditional writes prevent race conditions.

---

## Pattern 8: Tier-Gated Feature Access

**NFR Addressed**: APP-SEC-03 (authorization), BR-9 (monetization)

**Pattern**: Dual-layer enforcement — frontend hides UI, backend rejects requests.

**Frontend (optimistic)**:
```typescript
// In component
const { tier } = useAuth();
if (tier === 'free') {
  return <UpgradePrompt feature="AI Advisor" />;
}
return <AIAssistant />;
```

**Backend (authoritative)**:
```typescript
// In Middy middleware or service layer
const tierGate = (requiredTier: Tier[]) => {
  return {
    before: async (request) => {
      const { tier } = request.event.auth;
      if (!requiredTier.includes(tier)) {
        throw new ForbiddenError('Upgrade to access this feature', { requiredTier });
      }
    },
  };
};

// Usage in handler
export const handler = middy(aiQueryHandler)
  .use(authMiddleware())
  .use(tierGate(['paid', 'premium']));
```

**Benefit**: Frontend provides instant UX feedback. Backend is the security boundary — even if frontend is bypassed, backend rejects unauthorized requests.
