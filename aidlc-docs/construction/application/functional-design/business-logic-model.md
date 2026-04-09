# Business Logic Model — Unit 2: Application

## Overview
Service orchestration flows, debate state machine transitions, real-time broadcast patterns, and error handling strategies.

---

## BLM-1: Service Orchestration

### BLM-1.1: Conference Lifecycle
```
Admin creates conference
  → ConferenceService.createConference()
  → generates conferenceId
  → stores in DynamoDB (PK: CONF#id, SK: CONF#id)

Admin adds committee
  → ConferenceService.addCommittee()
  → generates committeeId, PIN, invite link, QR code
  → stores in DynamoDB (PK: CONF#confId, SK: COMM#commId)
  → creates initial DebateState (stage: roll_call)
  → stores PIN index (GSI1: PIN#code → COMM)

Admin assigns chair
  → ConferenceService.assignChair()
  → updates committee record with chairUserId

Delegate joins via PIN
  → AuthService.validatePIN(pin)
  → lookup committee via GSI1 (PIN#code)
  → DelegateRepository.create() → stores (PK: COMM#commId, SK: DEL#delId)
  → if authenticated: link userId; if not: sessionScoped = true
  → WebSocketService.broadcastToCommittee('delegate_joined')
```

### BLM-1.2: Debate Flow Orchestration
```
Chair completes roll call
  → RollCallService.calculateQuorum()
  → if quorumMet: DebateService.transitionState(COMPLETE_ROLL_CALL)
    → DebateStateRepository.save(new state: agenda_setting)
    → WebSocketService.broadcastToCommittee('state_change')
    → EventLogRepository.append('stage_transition')
  → if !quorumMet: return error "Quorum not met"

Chair sets agenda (after vote passes)
  → DebateService.transitionState(SET_AGENDA, { topic })
  → DebateStateRepository.save(new state: gsl, currentTopic: topic)
  → WebSocketService.broadcastToCommittee('state_change')
  → EventLogRepository.append('agenda_set')

Delegate submits motion
  → MotionService.submitMotion()
  → validate motion type is available for current stage (BR-4.1)
  → MotionRepository.create()
  → WebSocketService.broadcastToCommittee('motion_update')
  → EventLogRepository.append('motion_submitted')

Chair approves motion (e.g., moderated caucus)
  → MotionService.approveMotion()
  → DebateService.transitionState(START_MOD_CAUCUS, { totalTime, speakingTime })
  → create caucus speaker queue + start timers
  → WebSocketService.broadcastToCommittee('state_change', 'timer_update')
  → EventLogRepository.append('motion_approved', 'stage_transition')
```

### BLM-1.3: Voting Flow
```
Chair initiates vote
  → VotingService.initiateVote(committeeId, subject)
  → create Vote record (status: open)
  → DebateService.transitionState(CLOSE_DEBATE) if coming from GSL
  → WebSocketService.broadcastToCommittee('vote_update')
  → EventLogRepository.append('vote_started')

Delegate casts vote
  → VotingService.recordVote(voteId, delegateId, choice)
  → validate eligibility (attendance status)
  → validate abstention allowed (BR-3.2)
  → VoteRepository.recordVote()
  → WebSocketService.broadcastToCommittee('vote_update')

Chair closes voting
  → VotingService.calculateResult(voteId)
  → apply majority rule (BR-3.1)
  → update Vote record (status: closed)
  → DebateService.transitionState(COMPLETE_VOTING)
  → WebSocketService.broadcastToCommittee('vote_update' with result)
  → EventLogRepository.append('vote_completed')
  → if resolution passed: trigger confetti event
```

### BLM-1.4: Resolution Flow
```
Delegate creates draft
  → ResolutionService.createResolution()
  → ResolutionRepository.create() (status: draft)

Delegate edits draft
  → ResolutionService.updateResolution()
  → run validation algorithm (BR-6)
  → return ValidationResult with errors/warnings

Delegate submits to chair
  → ResolutionService.submitForApproval()
  → update status: submitted
  → notify chair via WebSocket

Chair approves resolution
  → ResolutionService.approveResolution()
  → run auto-formatter (BR-6.7)
  → update status: approved → published
  → WebSocketService.broadcastToCommittee('resolution_update')

Delegate proposes amendment
  → ResolutionService.createAmendment()
  → link to parent resolution
  → notify chair for approval
```

### BLM-1.5: AI Service Flow
```
User queries AI
  → MonetizationService.checkFeatureAccess(userId, 'aiAdvisor')
  → if !authorized: return 403 "Upgrade to paid tier"
  → AIService.queryAdvisor(committeeId, question, debateContext)
    → retrieve current debate state for context
    → call Bedrock with ROP knowledge base + debate context
    → return AIResponse

Chair requests script
  → MonetizationService.checkFeatureAccess(userId, 'chairScriptAI')
  → AIService.generateScript(committeeId, debateContext)
    → generate contextual script lines based on current stage
    → return script text
```

### BLM-1.6: Export Flow
```
User requests PDF export
  → ExportService.generateDebateLogPDF(committeeId)
    → EventLogRepository.findByCommitteeId()
    → ExportService.getParticipationAnalytics()
    → render React PDF components (@react-pdf/renderer)
    → upload to S3 ExportsBucket
    → generate pre-signed URL (1 hour expiry)
    → return download URL
```

---

## BLM-2: Real-Time Broadcast Patterns

### BLM-2.1: Broadcast Architecture
```
Lambda Handler
  → Business Logic (service layer)
  → State Change
  → WebSocketService.broadcastToCommittee(committeeId, event, payload)
    → ConnectionRepository.findByCommitteeId(committeeId)
    → for each connection: API Gateway Management API POST @connections/{connectionId}
    → handle stale connections (410 Gone → delete from DynamoDB)
```

### BLM-2.2: Event Types and Payloads
| Event | Trigger | Payload | Recipients |
|---|---|---|---|
| state_change | Any stage transition | Full DebateState | All committee members |
| timer_update | Timer start/pause/reset/adjust | TimerState | All committee members |
| speaker_change | Queue add/remove/reorder/advance | SpeakerQueueState | All committee members |
| motion_update | Motion submit/approve/deny | Motion | All committee members |
| vote_update | Vote start/cast/close | Vote or VoteResult | All committee members |
| resolution_update | Resolution submit/approve/publish | Resolution | All committee members |
| notification | Breaking news approved | Notification | All committee members |
| delegate_joined | New delegate joins | Delegate summary | All committee members |

### BLM-2.3: Client-Side State Sync
- On WebSocket connect: client requests full state sync (GET /api/committees/{id}/state)
- On reconnect after disconnect: same full state sync
- During active session: incremental updates via WebSocket events
- Conflict resolution: server state is authoritative — client overwrites local state on sync

---

## BLM-3: Error Handling Strategy

### BLM-3.1: Backend Error Categories
| Category | HTTP Status | Handling |
|---|---|---|
| Validation error | 400 | Return field-level errors, client displays inline |
| Authentication error | 401 | Redirect to login |
| Authorization error | 403 | Display "not authorized" message |
| Not found | 404 | Display "not found" page |
| State conflict | 409 | Return current state, client syncs |
| Rate limit | 429 | Client retries with backoff |
| Server error | 500 | Log to CloudWatch, return generic error, client shows "something went wrong" |
| AI service unavailable | 503 | Return graceful message, core features continue |

### BLM-3.2: Error Response Format
```typescript
interface ErrorResponse {
  error: {
    code: string;           // e.g., 'QUORUM_NOT_MET', 'INVALID_TRANSITION'
    message: string;        // human-readable
    details?: Record<string, string>; // field-level errors
  };
}
```

### BLM-3.3: Frontend Error Handling
- API errors: display toast notification (using MUI Snackbar)
- Validation errors: display inline on form fields
- Network errors: show connection status banner
- AI errors: show "AI unavailable" message, core features unaffected
- State conflicts: auto-sync from server, no user action needed

---

## BLM-4: Authentication Flow

### BLM-4.1: Google OAuth Flow
```
User clicks "Sign in with Google"
  → Redirect to Cognito Hosted UI (Google provider)
  → Google authenticates user
  → Redirect back with authorization code
  → Exchange code for tokens (Cognito)
  → Store tokens in memory (access + id) and httpOnly cookie (refresh)
  → Fetch user profile from token claims
  → Redirect to dashboard
```

### BLM-4.2: Email/Password Flow
```
User registers
  → Cognito creates user (email verification required)
  → User receives verification email
  → User confirms email
  → User can now log in

User logs in
  → Cognito SRP authentication
  → Returns tokens
  → Same token storage as OAuth flow
```

### BLM-4.3: PIN Join Flow
```
User enters PIN on join page
  → AuthService.validatePIN(pin)
  → If authenticated: link delegate to userId, return committee info
  → If not authenticated: create session-scoped delegate, issue temporary session token
  → Redirect to committee view
```

### BLM-4.4: Token Management
- Access token: short-lived (1 hour), stored in memory
- Refresh token: long-lived (30 days), stored in httpOnly secure cookie
- Token refresh: automatic before expiry using refresh token
- Logout: invalidate refresh token server-side, clear all tokens client-side

---

## BLM-5: Repository Layer Pattern

### BLM-5.1: DynamoDB Single-Table Mapping
All repositories map to the same MunkeyTable using composite keys:

| Repository | PK Pattern | SK Pattern | GSI Usage |
|---|---|---|---|
| ConferenceRepository | CONF#confId | CONF#confId | GSI2: USER#userId → CONF#confId |
| CommitteeRepository | CONF#confId | COMM#commId | GSI1: PIN#code → COMM |
| DelegateRepository | COMM#commId | DEL#delId | — |
| DebateStateRepository | COMM#commId | STATE | — |
| ResolutionRepository | COMM#commId | RES#resId | — |
| VoteRepository | VOTE#voteId | DEL#delId | — |
| MotionRepository | COMM#commId | MOT#timestamp | — |
| EventLogRepository | COMM#commId | LOG#timestamp | — |
| ConnectionRepository | connectionId (separate table) | — | CommitteeIndex: committeeId |

### BLM-5.2: Abstraction Contract
- Business logic calls repository interfaces only (never DynamoDB SDK directly)
- Repository implementations handle DynamoDB-specific concerns (marshalling, key construction, GSI queries)
- Migration to RDS: rewrite repository implementations only, business logic unchanged
