# Application Design — MUN-key.com Platform (Consolidated)

## Technology Stack

| Layer | Technology | Rationale |
|---|---|---|
| Frontend | React (JavaScript) + MUI 5 | User preference, large ecosystem, material design |
| State Management | React Context + useReducer | No extra dependencies, sufficient for this scale |
| Debate State Machine | XState | Formal states/transitions/guards, visualizable, fits MUN debate flow perfectly |
| Backend | AWS Lambda (direct integration) | Cheapest option, no framework overhead, each route = one Lambda |
| API Gateway | AWS API Gateway (REST + WebSocket) | REST for CRUD, WebSocket for real-time |
| Database | DynamoDB (moderate abstraction) | Serverless, pay-per-use; repository pattern for future RDS migration |
| Auth | Amazon Cognito | Google OAuth + email/password, JWT tokens |
| AI | Amazon Bedrock | AWS-native, ROP document processing |
| Frontend Hosting | S3 + CloudFront | Global CDN, low cost |
| Real-Time | WebSocket + SSE/polling fallback | Lowest latency for live debate |

## Architecture Overview

```
+------------------+     +-------------------+     +------------------+
|   React SPA      |     | API Gateway       |     | AWS Services     |
|   (S3+CloudFront)|     | (REST+WebSocket)  |     |                  |
|                  |     |                   |     |  +------------+  |
|  +------------+  |REST |  +-------------+  |     |  | DynamoDB   |  |
|  | Auth       |--+---->|  | Lambda Fns  |--+---->|  +------------+  |
|  +------------+  |     |  | (per route) |  |     |  +------------+  |
|  +------------+  |WS   |  +-------------+  |     |  | Cognito    |  |
|  | DebateEngine|-+---->|  +-------------+  |     |  +------------+  |
|  | (XState)   |  |     |  | WS Lambda   |--+---->|  +------------+  |
|  +------------+  |     |  | (connect/   |  |     |  | Bedrock    |  |
|  +------------+  |     |  |  disconnect/|  |     |  +------------+  |
|  | Components |  |     |  |  default)   |  |     |  +------------+  |
|  +------------+  |     |  +-------------+  |     |  | S3 (ROP    |  |
+------------------+     +-------------------+     |  |  docs+assets)| |
                                                   |  +------------+  |
                                                   +------------------+
```

## Component Summary

### Frontend (14 components)
- **AuthModule**: Google OAuth, email/password, PIN join, route guards
- **ConferenceManager**: Conference/committee CRUD, cross-committee dashboard
- **DebateEngine**: XState state machine — 8 states, 11 transitions, guard conditions
- **TimerSystem**: Dual timers (speech + caucus), sync via WebSocket
- **SpeakerQueue**: GSL/caucus queues, reorder, yield, auto-advance
- **MotionsPanel**: Submit, approve/deny, context-aware filtering
- **VotingModule**: Roll call voting, manual override, majority rules
- **ResolutionEditor**: Draft, validate (deterministic algorithm), auto-format, submit
- **AIAssistant**: Chat interface for ROP queries (paid feature)
- **ChairScriptScreen**: Contextual script lines per debate stage
- **ObserverPressView**: Read-only feed, press articles, breaking news
- **DebateLog**: Event log, participation charts, PDF export
- **DisplaySettings**: Themes, projector mode, i18n, guided mode
- **RealTimeSync**: WebSocket lifecycle, broadcast, reconnect, fallback

### Backend (14 services)
- **AuthService**: Cognito integration, JWT validation, PIN management
- **ConferenceService**: Conference/committee lifecycle, join methods
- **DebateService**: State machine validation, state persistence, broadcast orchestration
- **RollCallService**: Attendance tracking, quorum calculation
- **SpeakerService**: Queue management, timer state
- **MotionService**: Motion processing, context-aware filtering
- **VotingService**: Vote recording, majority calculation
- **ResolutionService**: Resolution lifecycle, validation, amendments
- **AIService**: Bedrock integration, ROP processing, paid-tier gating
- **WebSocketService**: Connection management, room-based broadcasting
- **ExportService**: PDF generation for logs and resolutions
- **NotificationService**: Breaking news, system notifications
- **MonetizationService**: Tier management, feature access control
- **I18nService**: Translation resources, fallback logic

### Data Layer
- **Repository Layer**: 8 repository interfaces (Conference, Committee, Delegate, DebateState, Resolution, Vote, Motion, EventLog, Connection)
- **DynamoDB Implementation**: Single-table design patterns
- **Abstraction Level**: Moderate — business logic never calls DynamoDB SDK directly; migration to RDS requires rewriting repository implementations only

## Debate State Machine (XState)

```
                    +-------------+
                    |  RollCall   |
                    +------+------+
                           | COMPLETE_ROLL_CALL (quorumMet)
                    +------v------+
                    |AgendaSetting|
                    +------+------+
                           | SET_AGENDA (topicSelected)
                    +------v------+
               +--->|    GSL      |<---+
               |    +--+---+--+--+    |
               |       |   |  |       |
               |       |   |  +-------+-----> CLOSE_DEBATE
               |       |   |          |       (motionPassed)
               |       |   |    +-----v-----+
               |       |   |    |  Voting   |
               |       |   |    +-----+-----+
               |       |   |          | COMPLETE_VOTING
               |       |   |          +----> (back to GSL)
               |       |   |
               |  START_MOD START_UNMOD
               |       |        |
          END  | +-----v----+   +-----v--------+
          CAUCUS | ModCaucus|   |UnmodCaucus   |
               | +----------+   +--------------+
               +----+               +----+
                    |  END_CAUCUS        |
                    +--------------------+

  Any State --> SUSPEND_MEETING --> Suspended --> RESUME --> (previous)
  Any State --> ADJOURN_MEETING --> Adjourned (final)
```

## Key Design Decisions

1. **XState for debate flow**: Formal state machine with guards ensures only valid transitions occur. Visualizable for debugging.
2. **Direct Lambda integration**: No Express/Fastify overhead. Each route is a standalone Lambda. Cheapest option.
3. **Moderate repository abstraction**: DynamoDB-specific patterns (single-table) used in repository layer, but business logic is decoupled. RDS migration = rewrite repositories only.
4. **Deterministic resolution validation**: Rule-based algorithm, not AI. Available on free tier, consistent results.
5. **WebSocket for real-time**: API Gateway WebSocket API with DynamoDB connection tracking. Fallback to SSE/polling.
6. **AI features gated behind paid tier**: MonetizationService checks access before any Bedrock call.

## Reference Artifacts
- Detailed components: `components.md`
- Method signatures: `component-methods.md`
- Service orchestration: `services.md`
- Dependency matrix: `component-dependency.md`
- Lovable UI mockup: `.assets/mockup-maker-main`
