# Code Generation Plan — Unit 2: Application

## Unit Context
- **Unit**: Application (React frontend + Lambda backend + shared types)
- **Technology**: TypeScript monorepo (npm workspaces), React 18 + MUI 5 + XState (frontend), Node.js 20.x + Middy + esbuild (backend)
- **Code Location**: `munkey/` in workspace root (monorepo)
- **Dependencies**: Infrastructure unit (`infrastructure/` — already built, provides AWS resources via stack outputs)
- **Consumed From**: Infrastructure unit CfnOutputs (Cognito, DynamoDB, S3, API Gateway, Bedrock, IAM roles)

## Project Structure
```
munkey/
  package.json                          # npm workspaces root
  packages/
    shared/                             # @munkey/shared
      package.json
      tsconfig.json
      src/
        types/                          # All domain entity interfaces
          index.ts
        constants/
          debate-stages.ts
          motion-types.ts
          phrases.ts                    # Preambulatory + operative phrase lists
          countries.json                # 193 UN members + 2 observers
        validators/
          resolution-validator.ts
          resolution-formatter.ts
        utils/
          quorum.ts
          majority.ts
          motion-rules.ts
        index.ts                        # Barrel export
    frontend/                           # @munkey/frontend
      package.json
      tsconfig.json
      vite.config.ts
      index.html
      public/
      src/
        main.tsx
        App.tsx
        theme/                          # MUI 5 themes (purple, blue, green, cyan)
        i18n/                           # react-i18next config + locale files
        contexts/                       # Auth, Debate, RealTime, I18n, Theme
        hooks/                          # useDebate, useTimer, useSpeakers, etc.
        api/                            # Typed API client
        machines/                       # XState debate state machine
        components/
          auth/                         # FC-1: AuthModule
          conference/                   # FC-2: ConferenceManager
          debate/                       # FC-3-7: DebateEngine, Timer, Speakers, Motions, Voting
          resolution/                   # FC-8: ResolutionEditor
          ai/                           # FC-9-10: AIAssistant, ChairScript
          observer/                     # FC-11: ObserverPressView
          log/                          # FC-12: DebateLog
          settings/                     # FC-13: DisplaySettings
          realtime/                     # FC-14: RealTimeSync
          common/                       # Shared UI (Navbar, StageIndicator, BottomBannerAd, GuidedTooltip)
        pages/                          # Route pages
    backend/                            # @munkey/backend
      package.json
      tsconfig.json
      src/
        handlers/                       # 46 Lambda handlers (one per route)
          auth/
          conferences/
          committees/
          speakers/
          motions/
          voting/
          rollcall/
          resolutions/
          ai/
          export/
          log/
          press/
          websocket/
        services/                       # 14 service classes
        repositories/
          interfaces/                   # Repository interfaces
          dynamodb/                     # DynamoDB implementations
            helpers/
              key-builder.ts
              marshaller.ts
        middleware/                      # Middy plugins (auth, validation, tierGate, cors, error, roleGuard)
        utils/                          # Shared backend utilities
  infrastructure/                       # CDK app stack for Application unit
    lib/
      munkey-app-stack.ts               # Main app stack
      constructs/                       # Lambda construct groups
```

## Generation Steps

### Phase A: Monorepo Scaffolding
- [x] Step 1: Root monorepo — package.json (npm workspaces), root tsconfig.json
- [x] Step 2: @munkey/shared — package.json, tsconfig.json, barrel exports

### Phase B: Shared Package
- [x] Step 3: Domain types — All TypeScript interfaces from domain-entities.md
- [x] Step 4: Constants — Debate stages, motion types, preambulatory/operative phrases, countries.json
- [x] Step 5: Shared validators — Resolution validator + formatter (deterministic algorithm from BR-6)
- [x] Step 6: Shared utils — Quorum calculator, majority calculator, motion rules

### Phase C: Backend Foundation
- [x] Step 7: Backend scaffolding — package.json, tsconfig.json
- [x] Step 8: Middleware — Middy plugins (authMiddleware, inputValidator, tierGate, corsMiddleware, errorHandler, roleGuard)
- [x] Step 9: Repository interfaces — All 9 repository interfaces
- [x] Step 10: DynamoDB implementations — Key builder, marshaller, all 9 repository implementations
- [x] Step 11: Services (core) — AuthService, ConferenceService, DebateService, RollCallService
- [x] Step 12: Services (debate) — SpeakerService, MotionService, VotingService, ResolutionService
- [x] Step 13: Services (support) — AIService, WebSocketService, ExportService, NotificationService, MonetizationService, I18nService
- [x] Step 14: Lambda handlers (auth + conference) — 8 handlers with Middy stack
- [x] Step 15: Lambda handlers (debate + speakers + motions) — 11 handlers
- [x] Step 16: Lambda handlers (voting + rollcall) — 8 handlers
- [x] Step 17: Lambda handlers (resolutions + AI + export) — 10 handlers
- [x] Step 18: Lambda handlers (log + press + websocket) — 7 handlers

### Phase D: Frontend Foundation
- [x] Step 19: Frontend scaffolding — package.json, tsconfig.json, vite.config.ts, index.html, main.tsx, App.tsx
- [x] Step 20: Theme + i18n — MUI 5 theme provider (4 themes), react-i18next setup, English locale files
- [x] Step 21: Contexts — AuthContext, DebateContext, RealTimeContext, I18nContext, ThemeContext
- [x] Step 22: API client + hooks — Typed fetch wrapper, useDebate, useTimer, useSpeakers, useVoting, useRealTime hooks
- [x] Step 23: XState machine — Debate state machine with all states, transitions, guards, actions

### Phase E: Frontend Components
- [x] Step 24: Common components — Navbar, StageIndicator, BottomBannerAd, GuidedModeTooltip, UpgradePrompt
- [x] Step 25: Auth components (FC-1) — LoginPage, RegisterPage, JoinPage, route guards
- [x] Step 26: Conference components (FC-2) — ConferenceDashboard, CreateConference, CommitteeCard
- [x] Step 27: Debate components (FC-3,4,5) — DebateProvider, TimerSystem, SpeakerQueue
- [x] Step 28: Debate components (FC-6,7) — MotionsPanel, VotingModule (with confetti)
- [x] Step 29: Resolution components (FC-8) — ResolutionEditor with inline validation
- [x] Step 30: AI + Chair components (FC-9,10) — AIAssistant, ChairScriptScreen
- [x] Step 31: Observer + Log components (FC-11,12) — ObserverPressView, DebateLog with Recharts analytics
- [x] Step 32: Settings + RealTime (FC-13,14) — DisplaySettings, RealTimeProvider (WS→SSE→polling)
- [x] Step 33: Pages + routing — All route pages, React Router setup, lazy loading

### Phase F: Application CDK Stack
- [x] Step 34: MunkeyAppStack — CDK stack with Lambda constructs, API route integrations, frontend deployment

### Phase G: Documentation
- [x] Step 35: Code summary — Documentation in aidlc-docs/construction/application/code/

## Key Design References
- **Domain entities**: `aidlc-docs/construction/application/functional-design/domain-entities.md`
- **Business rules**: `aidlc-docs/construction/application/functional-design/business-rules.md`
- **Business logic model**: `aidlc-docs/construction/application/functional-design/business-logic-model.md`
- **Frontend components**: `aidlc-docs/construction/application/functional-design/frontend-components.md`
- **NFR patterns**: `aidlc-docs/construction/application/nfr-design/nfr-design-patterns.md`
- **Logical components**: `aidlc-docs/construction/application/nfr-design/logical-components.md`
- **Infrastructure design**: `aidlc-docs/construction/application/infrastructure-design/infrastructure-design.md`
- **Deployment architecture**: `aidlc-docs/construction/application/infrastructure-design/deployment-architecture.md`
- **Tech stack**: `aidlc-docs/construction/application/nfr-requirements/tech-stack-decisions.md`

## Key Decisions Summary (for code generation context)
- Monorepo: npm workspaces with 3 packages (shared, frontend, backend)
- Frontend: React 18 + MUI 5 + XState v5 + Vite + react-i18next + Recharts + @react-pdf/renderer + canvas-confetti
- Backend: Node.js 20.x Lambda + Middy middleware + Zod validation + esbuild bundling
- State machine: XState with full suspend/resume snapshot
- Timer: hybrid sync (server timestamps, client-side countdown)
- Real-time: WebSocket → SSE → polling fallback
- Repository: DynamoDB single-table with conditional writes, key builder pattern
- Auth: Cognito JWT + Middy authMiddleware, PIN 6-digit reusable
- Monetization: dual enforcement (frontend cached tier + backend tierGate middleware)
- Resolution validation: deterministic algorithm in @munkey/shared (runs on both client + server)
- Auto-formatter: moderate (spacing, indentation, numbering, clause-ending punctuation)
- PDF export: @react-pdf/renderer in Lambda
- Ads: bottom banner on free tier
- Guided mode: inline tooltips, dismissible, localStorage persistence
- Event log: high-level events only
- Country database: static JSON (193 + 2 observers)
