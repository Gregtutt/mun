# Frontend Components — Unit 2: Application

## Overview
Component hierarchy, props/state definitions, page routing, and API integration points for the React SPA.

---

## Page Routing

| Route | Page | Auth Required | Roles |
|---|---|---|---|
| `/` | LandingPage | No | — |
| `/login` | LoginPage | No | — |
| `/register` | RegisterPage | No | — |
| `/join` | JoinPage (PIN/link) | No | — |
| `/dashboard` | UserDashboard | Yes | All |
| `/conference/:confId` | ConferenceDashboard | Yes | Admin |
| `/conference/:confId/create` | CreateConference | Yes | Admin |
| `/committee/:commId/chair` | ChairDashboard | Yes | Chair |
| `/committee/:commId/delegate` | DelegateView | Yes/Session | Delegate |
| `/committee/:commId/observer` | ObserverView | Yes/Session | Observer |
| `/committee/:commId/projector` | ProjectorView | No | — |
| `/settings` | SettingsPage | Yes | All |
| `*` | NotFoundPage | No | — |

---

## React Context Providers

### AuthContext
```typescript
interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  tier: Tier;
  login: (provider: 'google' | 'email', credentials?: EmailCredentials) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
}
```

### DebateContext
```typescript
interface DebateContextValue {
  state: DebateState | null;
  isLoading: boolean;
  dispatch: (event: string, payload?: unknown) => Promise<void>;
  // Derived state
  currentStage: DebateStage;
  currentSpeaker: QueuedSpeaker | null;
  isQuorumMet: boolean;
  availableMotions: MotionType[];
}
```

### RealTimeContext
```typescript
interface RealTimeContextValue {
  connectionStatus: 'connected' | 'reconnecting' | 'disconnected';
  transport: 'websocket' | 'sse' | 'polling';
  send: (event: string, payload: unknown) => void;
  subscribe: (event: string, handler: (payload: unknown) => void) => () => void;
}
```

### I18nContext
```typescript
interface I18nContextValue {
  locale: string;
  t: (key: string, params?: Record<string, string>) => string;
  setLocale: (locale: string) => void;
  availableLocales: string[];
}
```

### ThemeContext
```typescript
interface ThemeContextValue {
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
  isProjectorMode: boolean;
  setProjectorMode: (enabled: boolean) => void;
  isGuidedMode: boolean;
  setGuidedMode: (enabled: boolean) => void;
}

type ThemeName = 'purple' | 'blue' | 'green' | 'cyan';
```

---

## Component Definitions

### FC-1: AuthModule
**Location**: `src/components/auth/`
**Pages**: LoginPage, RegisterPage, JoinPage
**Props**: None (uses AuthContext)
**State**: form fields, validation errors, loading state
**API Integration**:
- POST `/api/auth/login` → AuthService.authenticateEmail
- POST `/api/auth/register` → AuthService.registerEmail
- GET `/api/auth/google` → redirect to Cognito Hosted UI
- POST `/api/auth/join` → AuthService.validatePIN
**Form Validation**:
- Email: required, valid email format
- Password: min 8 chars, uppercase, lowercase, digit
- PIN: exactly 6 digits
**data-testid**: `login-form-email-input`, `login-form-password-input`, `login-form-submit-button`, `login-form-google-button`, `register-form-submit-button`, `join-form-pin-input`, `join-form-submit-button`

### FC-2: ConferenceManager
**Location**: `src/components/conference/`
**Pages**: ConferenceDashboard, CreateConference
**Props**: `conferenceId: string`
**State**: conference data, committees list, loading/error states
**API Integration**:
- GET `/api/conferences` → ConferenceService.getConference
- POST `/api/conferences` → ConferenceService.createConference
- POST `/api/conferences/:id/committees` → ConferenceService.addCommittee
- PUT `/api/conferences/:id` → ConferenceService.updateConference
- GET `/api/conferences/:id/dashboard` → ConferenceService.getConferenceDashboard
**Form Validation**:
- Conference name: required, max 100 chars
- Dates: start before end, not in past
- Committee name: required, max 100 chars
**data-testid**: `conference-create-form`, `conference-name-input`, `conference-submit-button`, `committee-add-button`, `conference-dashboard-grid`

### FC-3: DebateEngine (XState)
**Location**: `src/machines/debateMachine.ts`, `src/components/debate/DebateProvider.tsx`
**Props**: `committeeId: string`
**State**: XState machine context (see domain entities: DebateState)
**API Integration**:
- GET `/api/committees/:id/state` → DebateService.getDebateState
- POST `/api/committees/:id/transition` → DebateService.transitionState
**WebSocket**: subscribes to `state_change` events, syncs machine state
**Guards**: quorumMet, topicSelected, motionApproved, extensionApproved, motionPassed
**data-testid**: `debate-stage-indicator`, `debate-current-topic`

### FC-4: TimerSystem
**Location**: `src/components/debate/TimerSystem.tsx`
**Props**: `timerState: TimerState`, `isChair: boolean`
**State**: local calculated remaining time (hybrid sync)
**API Integration**:
- POST `/api/committees/:id/timer` → SpeakerService.updateTimerState
**WebSocket**: subscribes to `timer_update` events
**Behavior**: calculates remaining time locally from `startedAt + duration`, syncs on state change events
**data-testid**: `timer-speech-display`, `timer-caucus-display`, `timer-start-button`, `timer-pause-button`, `timer-reset-button`, `timer-adjust-plus-15`, `timer-adjust-minus-15`

### FC-5: SpeakerQueue
**Location**: `src/components/debate/SpeakerQueue.tsx`
**Props**: `queue: SpeakerQueueState`, `isChair: boolean`
**State**: local queue display
**API Integration**:
- POST `/api/committees/:id/speakers` → SpeakerService.addToQueue
- DELETE `/api/committees/:id/speakers/:delegateId` → SpeakerService.removeFromQueue
- PUT `/api/committees/:id/speakers/reorder` → SpeakerService.reorderQueue
- POST `/api/committees/:id/speakers/next` → SpeakerService.advanceSpeaker
- POST `/api/committees/:id/speakers/yield` → SpeakerService.yieldFloor
**WebSocket**: subscribes to `speaker_change` events
**data-testid**: `speaker-queue-list`, `speaker-current`, `speaker-add-button`, `speaker-next-button`, `speaker-yield-select`

### FC-6: MotionsPanel
**Location**: `src/components/debate/MotionsPanel.tsx`
**Props**: `currentStage: DebateStage`, `isChair: boolean`
**State**: pending motions list, available motion types
**API Integration**:
- POST `/api/committees/:id/motions` → MotionService.submitMotion
- GET `/api/committees/:id/motions/available` → MotionService.getAvailableMotionTypes
- GET `/api/committees/:id/motions/pending` → MotionService.getPendingMotions
- PUT `/api/committees/:id/motions/:motionId/approve` → MotionService.approveMotion
- PUT `/api/committees/:id/motions/:motionId/deny` → MotionService.denyMotion
**WebSocket**: subscribes to `motion_update` events
**data-testid**: `motions-panel`, `motion-submit-button`, `motion-type-select`, `motion-approve-button`, `motion-deny-button`

### FC-7: VotingModule
**Location**: `src/components/debate/VotingModule.tsx`
**Props**: `isChair: boolean`, `delegateId?: string`
**State**: active vote, individual vote status, results
**API Integration**:
- POST `/api/committees/:id/votes` → VotingService.initiateVote
- POST `/api/committees/:id/votes/:voteId/cast` → VotingService.recordVote
- POST `/api/committees/:id/votes/:voteId/close` → VotingService.calculateResult
- POST `/api/committees/:id/votes/:voteId/override` → VotingService.overrideTally
**WebSocket**: subscribes to `vote_update` events
**Confetti**: triggered on resolution passage (vote result: passed + subject type: resolution)
**data-testid**: `voting-panel`, `vote-yes-button`, `vote-no-button`, `vote-abstain-button`, `vote-initiate-button`, `vote-close-button`, `vote-result-display`

### FC-8: ResolutionEditor
**Location**: `src/components/resolution/ResolutionEditor.tsx`
**Props**: `committeeId: string`, `delegateId: string`
**State**: draft content, validation results, formatting preview
**API Integration**:
- POST `/api/committees/:id/resolutions` → ResolutionService.createResolution
- PUT `/api/resolutions/:id` → ResolutionService.updateResolution
- POST `/api/resolutions/:id/validate` → ResolutionService.validateResolution
- POST `/api/resolutions/:id/submit` → ResolutionService.submitForApproval
- POST `/api/resolutions/:id/amendments` → ResolutionService.createAmendment
**Client-Side**: validation algorithm runs locally for instant feedback (same algorithm as backend)
**data-testid**: `resolution-editor`, `resolution-committee-input`, `resolution-topic-input`, `resolution-sponsors-input`, `resolution-preambulatory-editor`, `resolution-operative-editor`, `resolution-validate-button`, `resolution-submit-button`, `resolution-error-list`

### FC-9: AIAssistant
**Location**: `src/components/ai/AIAssistant.tsx`
**Props**: `committeeId: string`, `role: 'chair' | 'delegate'`
**State**: chat messages, loading state, tier access
**API Integration**:
- POST `/api/committees/:id/ai/query` → AIService.queryAdvisor (chair) or queryAssistant (delegate)
**Tier Gate**: check tier from AuthContext, show upgrade prompt if free tier
**data-testid**: `ai-assistant-panel`, `ai-input-field`, `ai-send-button`, `ai-message-list`, `ai-upgrade-prompt`

### FC-10: ChairScriptScreen
**Location**: `src/components/chair/ChairScriptScreen.tsx`
**Props**: `committeeId: string`, `currentStage: DebateStage`
**State**: script lines (static + AI-generated), loading state
**API Integration**:
- POST `/api/committees/:id/ai/script` → AIService.generateScript (paid tier)
**Behavior**: shows pre-written static scripts for free tier, AI-generated contextual scripts for paid tier
**data-testid**: `chair-script-panel`, `chair-script-line`, `chair-script-refresh-button`

### FC-11: ObserverPressView
**Location**: `src/components/observer/ObserverPressView.tsx`
**Props**: `committeeId: string`
**State**: live debate feed, press articles, breaking news queue
**API Integration**:
- GET `/api/committees/:id/state` → read-only debate state
- POST `/api/committees/:id/press/articles` → submit press article
- POST `/api/committees/:id/press/breaking-news` → submit breaking news (pending chair approval)
**WebSocket**: subscribes to all broadcast events (read-only)
**data-testid**: `observer-feed`, `press-article-form`, `press-submit-button`, `breaking-news-form`, `breaking-news-submit-button`

### FC-12: DebateLog
**Location**: `src/components/debate/DebateLog.tsx`
**Props**: `committeeId: string`
**State**: event log entries, analytics data
**API Integration**:
- GET `/api/committees/:id/log` → EventLogRepository.findByCommitteeId
- GET `/api/committees/:id/analytics` → ExportService.getParticipationAnalytics
- POST `/api/committees/:id/export/pdf` → ExportService.generateDebateLogPDF
**Charts**: speaking time pie chart, procedural contributions bar chart, substantive contributions stacked bar chart (using a charting library like recharts)
**data-testid**: `debate-log-list`, `debate-log-analytics`, `debate-log-export-button`, `chart-speaking-time`, `chart-procedural`, `chart-substantive`

### FC-13: DisplaySettings
**Location**: `src/components/settings/DisplaySettings.tsx`
**Props**: None (uses ThemeContext, I18nContext)
**State**: theme selection, projector mode toggle, guided mode toggle, language selection
**Behavior**:
- Theme switch: updates MUI theme provider
- Projector mode: opens `/committee/:id/projector` in new window (timer + speaker only, no controls)
- Guided mode: toggles inline tooltips for chairs (stored in localStorage)
- Language: switches i18n locale
**data-testid**: `settings-theme-select`, `settings-projector-toggle`, `settings-guided-toggle`, `settings-language-select`

### FC-14: RealTimeSync
**Location**: `src/components/realtime/RealTimeProvider.tsx`
**Props**: `committeeId: string`
**State**: connection status, transport type
**Behavior**:
1. Attempt WebSocket connection to `wss://{wsEndpoint}?committeeId={id}&token={jwt}`
2. On success: subscribe to all events, update DebateContext on state_change
3. On failure (3 retries, 5s intervals): fall back to SSE (`/api/committees/:id/events`)
4. On SSE failure: fall back to polling (GET `/api/committees/:id/state` every 30s)
5. Show connection status indicator (green/yellow/red dot)
6. On reconnect: full state sync from REST API
**data-testid**: `connection-status-indicator`

---

## Component Hierarchy (Chair Dashboard)

```
ChairDashboard
  +-- Navbar (with DisplaySettings access)
  +-- DebateProvider (XState + RealTimeSync)
       +-- StageIndicator (current debate stage)
       +-- TimerSystem (dual timers)
       +-- SpeakerQueue (queue + controls)
       +-- MotionsPanel (submit/approve/deny)
       +-- VotingModule (initiate/cast/results)
       +-- ResolutionEditor (view submitted resolutions)
       +-- AIAssistant (sidebar, paid tier)
       +-- ChairScriptScreen (contextual scripts)
       +-- DebateLog (event log + analytics)
       +-- GuidedModeTooltips (if enabled)
       +-- BottomBannerAd (if free tier)
```

## Component Hierarchy (Delegate View)

```
DelegateView
  +-- Navbar
  +-- DebateProvider (XState + RealTimeSync)
       +-- StageIndicator
       +-- TimerSystem (read-only)
       +-- SpeakerQueue (request to speak)
       +-- MotionsPanel (submit motions)
       +-- VotingModule (cast vote)
       +-- ResolutionEditor (draft/edit/submit)
       +-- AIAssistant (sidebar, paid tier)
       +-- DebateLog (read-only)
       +-- BottomBannerAd (if free tier)
```

## Component Hierarchy (Observer View)

```
ObserverView
  +-- Navbar
  +-- RealTimeSync
       +-- StageIndicator (read-only)
       +-- TimerSystem (read-only)
       +-- SpeakerQueue (read-only)
       +-- ObserverPressView (articles + breaking news)
       +-- DebateLog (read-only)
       +-- BottomBannerAd (if free tier)
```
