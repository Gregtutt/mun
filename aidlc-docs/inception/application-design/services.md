# Services & Orchestration — MUN-key.com Platform

## Service Architecture Overview

The backend follows a direct Lambda integration pattern — each API Gateway route maps to a dedicated Lambda function. Services are logical groupings of related Lambda functions that share repository access and business logic modules.

```
Client (React SPA)
    |
    +-- REST API (API Gateway) --> Lambda Functions --> Services --> Repositories --> DynamoDB
    |
    +-- WebSocket API (API Gateway) --> Lambda Functions --> WebSocketService --> DynamoDB (connections)
    |                                                    --> DebateService (state broadcast)
    |
    +-- S3 + CloudFront (static assets)
```

---

## Service Orchestration Patterns

### Pattern 1: Request-Response (REST)
Standard REST endpoints for CRUD operations and queries.
```
Client -> API Gateway (REST) -> Lambda -> Service -> Repository -> DynamoDB -> Response
```
Used by: ConferenceService, RollCallService, ResolutionService, ExportService, AuthService, MonetizationService

### Pattern 2: Real-Time Broadcast (WebSocket)
State changes are persisted and then broadcast to all connected participants.
```
Client -> API Gateway (WebSocket) -> Lambda -> Service -> Repository (persist)
                                                       -> WebSocketService (broadcast to committee)
```
Used by: DebateService, SpeakerService, MotionService, VotingService, TimerSync

### Pattern 3: AI Query (Async)
AI queries go through Bedrock with ROP context.
```
Client -> API Gateway (REST) -> Lambda -> AIService -> Bedrock (with ROP context) -> Response
```
Used by: AIService (advisor, assistant, script generation)

---

## Service Interaction Map

### DebateService (Central Orchestrator)
The DebateService is the core orchestrator. Most state-changing operations flow through it to ensure the debate state machine is respected.

```
MotionService.approveMotion()
  -> DebateService.transitionState()  (e.g., GSL -> ModeratedCaucus)
  -> WebSocketService.broadcastToCommittee()

VotingService.calculateResult()
  -> DebateService.transitionState()  (e.g., Voting -> GSL)
  -> WebSocketService.broadcastToCommittee()

RollCallService.calculateQuorum()
  -> DebateService context update (quorumMet flag)

SpeakerService.advanceSpeaker()
  -> WebSocketService.broadcastToCommittee()
```

### Auth Flow
```
AuthService.authenticateGoogle() -> Cognito -> JWT token
AuthService.validateToken() -> Cognito token verification
AuthService.generatePIN() -> ConferenceService (committee lookup) -> PIN stored in DynamoDB
```

### Resolution Flow
```
ResolutionService.createResolution() -> ResolutionRepository.create()
ResolutionService.validateResolution() -> Deterministic validation algorithm (no AI)
ResolutionService.submitForApproval() -> NotificationService (notify chair)
ResolutionService.approveResolution() -> WebSocketService.broadcastToCommittee()
```

### AI Flow
```
AIService.uploadROP() -> S3 (store document) -> Bedrock (index/embed)
AIService.queryAdvisor() -> DebateService.getDebateState() -> Bedrock (query with context)
AIService.queryAssistant() -> Bedrock (query with ROP context)
MonetizationService.checkFeatureAccess() -> gate before any AI call
```

---

## Lambda Function Grouping

Each service maps to a set of Lambda functions behind API Gateway routes:

| Service | Lambda Functions | API Type |
|---|---|---|
| AuthService | auth-google, auth-email, auth-register, auth-validate-pin | REST |
| ConferenceService | conference-create, conference-get, conference-update, conference-delete, committee-create, committee-join, conference-dashboard | REST |
| DebateService | debate-get-state, debate-transition | REST + WebSocket |
| RollCallService | rollcall-get, rollcall-update, rollcall-bulk | REST |
| SpeakerService | speaker-add, speaker-remove, speaker-reorder, speaker-advance, timer-update | WebSocket |
| MotionService | motion-submit, motion-approve, motion-deny, motion-list | REST + WebSocket |
| VotingService | vote-initiate, vote-cast, vote-result | REST + WebSocket |
| ResolutionService | resolution-create, resolution-update, resolution-validate, resolution-submit, resolution-approve, amendment-create | REST |
| AIService | ai-upload-rop, ai-query-advisor, ai-query-assistant, ai-generate-script | REST |
| WebSocketService | ws-connect, ws-disconnect, ws-default | WebSocket |
| ExportService | export-debate-log, export-resolution | REST |
| NotificationService | notification-submit, notification-approve, notification-broadcast | REST + WebSocket |
| MonetizationService | monetization-get-tier, monetization-check-access | REST |
| I18nService | i18n-get-translations | REST |
