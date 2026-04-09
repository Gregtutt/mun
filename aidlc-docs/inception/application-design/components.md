# Components — MUN-key.com Platform

## Technology Stack Summary
- **Frontend**: React (JavaScript) + MUI 5 + XState (debate state machine)
- **State Management**: React Context + useReducer
- **Backend**: AWS API Gateway (REST + WebSocket) with direct Lambda integration
- **Database**: DynamoDB with moderate repository abstraction
- **AI**: Amazon Bedrock
- **Auth**: Amazon Cognito (Google OAuth + email/password)
- **Hosting**: S3 + CloudFront (frontend), Lambda (backend)

---

## Frontend Components

### FC-1: AuthModule
**Purpose**: Handle user authentication (Google OAuth, email/password) and session management.
**Responsibilities**:
- Google OAuth sign-in flow via Cognito
- Email/password registration and login
- Session token management and refresh
- PIN-based session join (no account required)
- Protected route guards based on user role

### FC-2: ConferenceManager
**Purpose**: Admin interface for creating and managing conferences and committees.
**Responsibilities**:
- Conference CRUD (create, rename, delete)
- Committee setup within a conference (name, topic, assign chair)
- Generate join methods (invite link, PIN, QR code)
- Cross-committee dashboard with real-time status

### FC-3: DebateEngine (XState)
**Purpose**: Core state machine managing the debate flow lifecycle.
**Responsibilities**:
- Manage debate states: RollCall, AgendaSetting, GSL, ModeratedCaucus, UnmoderatedCaucus, Voting, Suspended, Adjourned
- Enforce valid state transitions based on motions and ROP
- Expose current state, available actions, and context to all UI components
- Guard conditions (quorum check, floor open, debate closed)

### FC-4: TimerSystem
**Purpose**: Manage speech timers and caucus countdown timers.
**Responsibilities**:
- Individual speech timer (configurable duration, play/pause/reset/adjust)
- Caucus total time countdown
- Dual timer display (speech + caucus simultaneously)
- Timer sync across all participants via WebSocket
- Alert on timer expiry

### FC-5: SpeakerQueue
**Purpose**: Manage the General Speakers' List and caucus speaker queues.
**Responsibilities**:
- Add/remove delegates from queue
- Reorder queue (up/down priority)
- Auto-advance to next speaker
- Yield handling (to chair, to delegate, to questions)
- Display current, next, and queued speakers

### FC-6: MotionsPanel
**Purpose**: Handle motion submission, approval, and execution.
**Responsibilities**:
- Motion submission form (type, topic, duration)
- Display pending motions to chair
- Chair approve/deny controls
- Motion voting trigger (when vote required)
- Context-aware motion filtering (only show valid motions for current state)
- Extension logic (link to active/concluded caucus)

### FC-7: VotingModule
**Purpose**: Manage voting procedures for motions, resolutions, and amendments.
**Responsibilities**:
- Roll call voting interface (Yes/No/Abstain per delegate)
- Manual override for hand votes (direct tally input)
- Subject selection (which motion/resolution/amendment)
- Enforce "Present and Voting" cannot abstain on substantive votes
- Calculate results based on majority rules
- Confetti celebration on resolution passage

### FC-8: ResolutionEditor
**Purpose**: Draft, edit, validate, and submit resolutions and amendments.
**Responsibilities**:
- Rich text editor for resolution drafting
- Deterministic validation algorithm (header, preambulatory, operative, spacing, country names)
- Red inline error highlighting with tooltips
- Auto-formatting (numbering, indentation, punctuation)
- Submit to chair workflow
- Amendment tracking linked to original resolution

### FC-9: AIAssistant
**Purpose**: AI-powered chat interface for delegates and chairs (paid feature).
**Responsibilities**:
- Natural language question input
- Context-aware responses based on uploaded ROP and current debate state
- Chair AI advisor ("Is this motion in order?")
- Delegate assistant ("What motions are in order right now?")
- Free-tier gating with upgrade prompt
- Graceful degradation when AI service unavailable

### FC-10: ChairScriptScreen
**Purpose**: Display contextual script lines for the chair.
**Responsibilities**:
- Pre-written script templates per debate stage
- AI-generated contextual scripts (paid feature)
- Dynamic variable substitution (country name, time, topic)

### FC-11: ObserverPressView
**Purpose**: Read-only debate view with press article submission.
**Responsibilities**:
- Live debate feed (current stage, speaker, motions, time)
- Press article/note submission form
- Breaking news submission (queued for chair approval)
- No debate interaction controls

### FC-12: DebateLog
**Purpose**: Automatic event logging and participation analytics.
**Responsibilities**:
- Chronological event log (timers, speakers, motions, votes)
- Participation charts (speaking time pie, procedural bar, substantive stacked bar)
- PDF export generation

### FC-13: DisplaySettings
**Purpose**: Theme switching, projector mode, and i18n language selection.
**Responsibilities**:
- Theme engine (Default, Classic, Forest, Ocean + white-label custom)
- Projector/mirror mode (timer + speaker only, no controls)
- Language selector with i18n integration
- Guided Mode toggle (for chairs)
- MUN Tutorial overlay toggle (for delegates)

### FC-14: RealTimeSync
**Purpose**: WebSocket connection management and real-time state synchronization.
**Responsibilities**:
- WebSocket connection lifecycle (connect, reconnect, fallback to SSE/polling)
- Broadcast state changes to all participants
- Receive and apply remote state updates
- Connection status indicator
- State reconciliation on reconnect

---

## Backend Components

### BC-1: AuthService
**Purpose**: Handle authentication, authorization, and session management.
**Responsibilities**:
- Cognito integration (Google OAuth, email/password)
- JWT token validation on every request
- Role-based access control (Admin, Chair, Delegate, Observer)
- PIN generation and validation for session join

### BC-2: ConferenceService
**Purpose**: CRUD operations for conferences and committees.
**Responsibilities**:
- Conference lifecycle management
- Committee creation and configuration
- Chair assignment
- Join method generation (PIN, invite link)
- Cross-committee status aggregation

### BC-3: DebateService
**Purpose**: Server-side debate state management and transition validation.
**Responsibilities**:
- Validate state transitions against ROP rules
- Persist debate state to database
- Broadcast state changes via WebSocket
- Enforce quorum and voting rules
- Motion processing and voting logic

### BC-4: RollCallService
**Purpose**: Manage attendance and quorum calculation.
**Responsibilities**:
- Record delegate attendance status
- Calculate quorum (2/3 threshold)
- Bulk operations (set all present, reset)

### BC-5: SpeakerService
**Purpose**: Manage speaker queues and timer state.
**Responsibilities**:
- GSL and caucus queue management
- Timer state persistence and sync
- Speaker order and yield handling

### BC-6: MotionService
**Purpose**: Process and validate motions.
**Responsibilities**:
- Motion submission and validation
- Context-aware motion filtering
- Motion voting orchestration
- Caucus creation from approved motions

### BC-7: VotingService
**Purpose**: Manage voting procedures and result calculation.
**Responsibilities**:
- Vote recording (per delegate)
- Majority rule calculation (simple, two-thirds)
- Enforce "Present and Voting" abstention rules
- Vote result persistence

### BC-8: ResolutionService
**Purpose**: Manage resolution and amendment lifecycle.
**Responsibilities**:
- Resolution CRUD
- Amendment tracking
- Chair approval workflow
- Resolution validation (delegates deterministic algorithm, server-side)

### BC-9: AIService
**Purpose**: Interface with Amazon Bedrock for AI features.
**Responsibilities**:
- ROP document upload, processing, and indexing
- Query Bedrock with ROP context + debate state
- Chair advisor responses
- Delegate assistant responses
- Chair script generation
- Paid-tier access enforcement

### BC-10: WebSocketService
**Purpose**: Manage WebSocket connections and message broadcasting.
**Responsibilities**:
- Connection management (connect, disconnect, reconnect)
- Room-based broadcasting (per committee)
- Message routing to appropriate handlers
- Connection state tracking in DynamoDB

### BC-11: ExportService
**Purpose**: Generate PDF exports of debate logs and resolutions.
**Responsibilities**:
- Debate log PDF generation
- Resolution PDF formatting
- Participation analytics rendering

### BC-12: NotificationService
**Purpose**: Handle press breaking news and system notifications.
**Responsibilities**:
- Breaking news submission and chair approval queue
- Notification broadcasting to committee participants
- Notification persistence

### BC-13: MonetizationService
**Purpose**: Manage subscription tiers, ad configuration, and feature gating.
**Responsibilities**:
- Tier management (free, paid, premium)
- Feature access checks (AI features, white-labeling, ad-free)
- Ad placement configuration
- Stripe/payment integration (future)

### BC-14: I18nService
**Purpose**: Manage translations and language resources.
**Responsibilities**:
- Translation resource storage and retrieval
- AI translation agent integration
- Fallback to English for missing translations
- Language resource caching

---

## Data Layer

### DL-1: Repository Layer (Moderate Abstraction)
**Purpose**: Abstract DynamoDB access behind repository interfaces.
**Responsibilities**:
- Repository interfaces per domain entity (Conference, Committee, Delegate, Resolution, Vote, DebateState, etc.)
- DynamoDB implementation using single-table design patterns
- Business logic calls repository methods, never DynamoDB SDK directly
- Migration to RDS requires rewriting repository implementations only
