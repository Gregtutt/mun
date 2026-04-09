# Functional Design Plan — Unit 2: Application

## Unit Context
- **Unit**: Application (React frontend + Lambda backend)
- **Dependencies**: Infrastructure unit (Cognito, DynamoDB, S3, API Gateway, Bedrock)
- **Stories**: US-1.1 through US-15.1 (all 15 user stories)
- **Frontend Components**: 14 (AuthModule, ConferenceManager, DebateEngine, TimerSystem, SpeakerQueue, MotionsPanel, VotingModule, ResolutionEditor, AIAssistant, ChairScriptScreen, ObserverPressView, DebateLog, DisplaySettings, RealTimeSync)
- **Backend Services**: 14 (AuthService, ConferenceService, DebateService, RollCallService, SpeakerService, MotionService, VotingService, ResolutionService, AIService, WebSocketService, ExportService, NotificationService, MonetizationService, I18nService)
- **Repositories**: 9 (Conference, Committee, Delegate, DebateState, Resolution, Vote, Motion, EventLog, Connection)

## Design Steps

- [x] Step 1: Domain Entities — Define all TypeScript types/interfaces for the data model (Conference, Committee, Delegate, DebateState, Motion, Resolution, Vote, EventLog, Connection, User, Timer, etc.)
- [x] Step 2: Business Rules — Document all validation rules, state transition guards, majority calculations, quorum rules, motion ordering rules, resolution validation algorithm, tier access rules
- [x] Step 3: Business Logic Model — Document service orchestration flows, debate state machine transitions, real-time broadcast patterns, error handling strategies
- [x] Step 4: Frontend Components — Component hierarchy, props/state definitions, page routing, form validation, API integration points per component
