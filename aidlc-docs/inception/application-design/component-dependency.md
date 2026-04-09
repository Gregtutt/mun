# Component Dependencies — MUN-key.com Platform

## Dependency Matrix

```
                    Auth  Conf  Debate  Roll  Speaker  Motion  Voting  Resol  AI   WS   Export  Notif  Monet  I18n  Repo
AuthService          -     .      .      .      .       .       .      .     .    .      .      .      .     .     x
ConferenceService    x     -      .      .      .       .       .      .     .    .      .      .      .     .     x
DebateService        x     .      -      x      .       .       .      .     .    x      .      .      .     .     x
RollCallService      x     .      x      -      .       .       .      .     .    x      .      .      .     .     x
SpeakerService       x     .      x      .      -       .       .      .     .    x      .      .      .     .     x
MotionService        x     .      x      .      .       -       x      .     .    x      .      .      .     .     x
VotingService        x     .      x      .      .       .       -      .     .    x      .      .      .     .     x
ResolutionService    x     .      .      .      .       .       .      -     .    x      .      x      .     .     x
AIService            x     .      x      .      .       .       .      .     -    .      .      .      x     .     x
WebSocketService     x     .      .      .      .       .       .      .     .    -      .      .      .     .     x
ExportService        x     .      .      .      .       .       .      x     .    .      -      .      .     .     x
NotificationService  x     .      .      .      .       .       .      .     .    x      .      -      .     .     x
MonetizationService  x     .      .      .      .       .       .      .     .    .      .      .      -     .     x
I18nService          .     .      .      .      .       .       .      .     .    .      .      .      .     -     x

Legend: x = depends on, . = no dependency, - = self
```

## Key Dependency Chains

### Critical Path: Debate Flow
```
MotionService -> DebateService -> WebSocketService -> All Clients
                              |-> RollCallService (quorum check)
VotingService -> DebateService -> WebSocketService -> All Clients
SpeakerService -> WebSocketService -> All Clients
```

### Auth Chain (every service)
```
All Services -> AuthService (JWT validation middleware)
```

### AI Chain
```
AIService -> MonetizationService (paid-tier gate)
          -> DebateService (current state context)
          -> Amazon Bedrock (external)
```

### Data Chain (every service)
```
All Services -> Repository Layer -> DynamoDB
```

## Communication Patterns

### Synchronous (REST)
- Client to backend for CRUD operations
- Service-to-service calls within a single Lambda execution (e.g., MotionService calls DebateService)

### Asynchronous (WebSocket)
- Backend to all clients for real-time state updates
- Timer sync, speaker changes, vote updates, motion notifications, breaking news

### Event Flow for a Typical Motion
```
1. Delegate submits motion          -> REST POST /motions
2. Chair sees pending motion        -> WebSocket broadcast (new_motion)
3. Chair approves motion            -> REST POST /motions/:id/approve
4. MotionService calls DebateService -> State transition (e.g., GSL -> ModCaucus)
5. DebateService calls WebSocket    -> Broadcast new state to all
6. All clients update UI            -> XState receives new state event
```

## Frontend Component Dependencies

```
App
 +-- AuthModule (provides auth context to all)
 +-- RealTimeSync (provides WebSocket context to all)
 +-- DebateEngine (XState - provides debate state to all)
      +-- TimerSystem (reads debate state for timer config)
      +-- SpeakerQueue (reads debate state for queue type)
      +-- MotionsPanel (reads debate state for available motions)
      +-- VotingModule (reads debate state for voting eligibility)
      +-- ResolutionEditor (independent, submits via REST)
      +-- AIAssistant (reads debate state for context)
      +-- ChairScriptScreen (reads debate state for context)
      +-- ObserverPressView (reads debate state, read-only)
      +-- DebateLog (reads all events)
 +-- ConferenceManager (Admin only, independent)
 +-- DisplaySettings (provides theme/i18n context to all)
```
