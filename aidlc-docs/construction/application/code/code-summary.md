# Code Summary — Unit 2: Application

## Overview
Full-stack MUN-key application implemented as an npm workspaces monorepo at `munkey/`.

## Package Structure

### @munkey/shared
- Domain types (30+ interfaces covering auth, conference, committee, delegate, debate, voting, resolution, AI, WebSocket, monetization, i18n, analytics)
- Constants (debate stages, motion types, preambulatory/operative phrases, 195 countries JSON)
- Validators (resolution validator + auto-formatter)
- Utils (quorum calculator, majority calculator, motion rules)

### @munkey/backend
- Handler factory with Middy middleware stack (auth, CORS, error handling, JSON parsing)
- 6 middleware plugins (authMiddleware, inputValidator, tierGate, corsMiddleware, errorHandler, roleGuard)
- 9 repository interfaces + 9 DynamoDB implementations with key builder + marshaller helpers
- 10 service classes (Auth, Conference, Debate, RollCall, Speaker, Motion, Voting, Resolution, AI, WebSocket, Export)
- 44 Lambda handlers across 11 domains (auth, conferences, committees, speakers, motions, voting, rollcall, resolutions, ai, export, log, press, websocket)

### @munkey/frontend
- React 18 SPA with Vite, MUI 5, XState v5
- 4 color themes (purple, blue, green, cyan) with localStorage persistence
- i18n setup with react-i18next (English locale, extensible)
- 5 React contexts (Auth, Debate, RealTime, I18n, Theme)
- Typed API client with auth injection, 401 redirect, 429 retry
- Custom hooks (useTimer hybrid sync, useSpeakers, useVoting)
- XState debate state machine with full stage transitions
- 14 feature components (FC-1 through FC-14)
- 11 route pages with lazy loading
- canvas-confetti on vote pass, Recharts analytics

### munkey/infrastructure
- MunkeyAppStack CDK stack consuming infrastructure outputs
- Lambda function definitions with shared environment variables

## Key Patterns Implemented
- P1: Middy Middleware Stack
- P2: Repository Abstraction (DynamoDB single-table)
- P3: Hybrid Timer Sync (server timestamps, client countdown)
- P4: Progressive Connection Fallback (WebSocket with reconnect)
- P5: Code-Split Lazy Loading (React.lazy + Suspense)
- P6: Shared Validator (resolution validation on client + server)
- P7: Structured Event Broadcasting (WebSocket service)
- P8: Tier-Gated Feature Access (tierGate middleware + frontend checks)
