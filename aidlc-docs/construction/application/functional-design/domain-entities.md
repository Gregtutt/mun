# Domain Entities — Unit 2: Application

## Overview
All TypeScript types/interfaces for the MUN-key.com data model. These are technology-agnostic domain types used by both frontend and backend (shared types package).

---

## Core Entities

### User
```typescript
interface User {
  userId: string;           // Cognito sub
  email: string;
  name: string;
  avatarUrl?: string;
  authProvider: 'google' | 'email';
  createdAt: string;        // ISO 8601
}
```

### Conference
```typescript
interface Conference {
  conferenceId: string;     // UUID
  name: string;
  description?: string;
  startDate: string;        // ISO 8601
  endDate: string;
  createdBy: string;        // userId
  tier: Tier;
  whiteLabel?: WhiteLabelConfig;
  createdAt: string;
  updatedAt: string;
}

interface WhiteLabelConfig {
  logoUrl?: string;
  primaryColor?: string;
  secondaryColor?: string;
  customDomain?: string;
}
```

### Committee
```typescript
interface Committee {
  committeeId: string;      // UUID
  conferenceId: string;
  name: string;
  topic?: string;
  chairUserId?: string;
  pin: string;              // 6-digit numeric, valid for conference duration, reusable
  inviteLink: string;
  qrCodeUrl: string;
  currentStage: DebateStage;
  createdAt: string;
  updatedAt: string;
}
```

### Delegate
```typescript
interface Delegate {
  delegateId: string;       // UUID
  committeeId: string;
  userId?: string;          // null if joined via PIN without account
  countryName: string;      // from static country list
  displayName: string;
  attendance: AttendanceStatus;
  joinedAt: string;
  sessionScoped: boolean;   // true if no account linked
}

type AttendanceStatus = 'not_present' | 'present' | 'present_and_voting';
```

## Debate State Entities

### DebateState
```typescript
interface DebateState {
  committeeId: string;
  stage: DebateStage;
  previousStage?: DebateStage;       // for resume from Suspended
  suspendedSnapshot?: SuspendedSnapshot; // full sub-state for resume
  currentTopic?: string;
  quorumMet: boolean;
  speakerQueue: SpeakerQueueState;
  activeMotions: Motion[];
  timerState: TimerState;
  updatedAt: string;
}

type DebateStage =
  | 'roll_call'
  | 'agenda_setting'
  | 'gsl'
  | 'moderated_caucus'
  | 'unmoderated_caucus'
  | 'voting'
  | 'suspended'
  | 'adjourned';

interface SuspendedSnapshot {
  stage: DebateStage;
  speakerQueue: SpeakerQueueState;
  timerState: TimerState;
  activeMotions: Motion[];
  currentTopic?: string;
}
```

### SpeakerQueueState
```typescript
interface SpeakerQueueState {
  queueType: 'gsl' | 'caucus';
  speakers: QueuedSpeaker[];
  currentSpeakerIndex: number;       // -1 if no active speaker
}

interface QueuedSpeaker {
  delegateId: string;
  countryName: string;
  addedAt: string;
}
```

### TimerState
```typescript
interface TimerState {
  speech: TimerInstance;
  caucus: TimerInstance;
}

interface TimerInstance {
  status: 'idle' | 'running' | 'paused';
  durationSeconds: number;           // total configured duration
  startedAt?: string;                // ISO 8601 server timestamp when started
  pausedRemainingSeconds?: number;   // remaining when paused
  // Clients calculate remaining = duration - (now - startedAt) when running
  // Server broadcasts state changes only (start/pause/reset/adjust)
}
```

## Motion Entities

### Motion
```typescript
interface Motion {
  motionId: string;         // UUID
  committeeId: string;
  delegateId: string;
  countryName: string;
  type: MotionType;
  topic?: string;
  totalTimeSeconds?: number;       // for caucuses
  speakingTimeSeconds?: number;    // for moderated caucus
  linkedMotionId?: string;         // for extend caucus (links to parent)
  status: MotionStatus;
  requiresVote: boolean;
  majorityRule: MajorityRule;
  createdAt: string;
}

type MotionType =
  | 'set_agenda'
  | 'moderated_caucus'
  | 'unmoderated_caucus'
  | 'extend_caucus'
  | 'close_debate'
  | 'suspend_meeting'
  | 'adjourn_meeting';

type MotionStatus = 'pending' | 'approved' | 'denied' | 'voted_pass' | 'voted_fail';

type MajorityRule = 'simple' | 'two_thirds';
```

## Voting Entities

### Vote
```typescript
interface Vote {
  voteId: string;           // UUID
  committeeId: string;
  subject: VoteSubject;
  status: 'open' | 'closed';
  majorityRule: MajorityRule;
  createdAt: string;
  closedAt?: string;
}

interface VoteSubject {
  type: 'motion' | 'resolution' | 'amendment';
  id: string;
  title: string;
}

interface VoteRecord {
  voteId: string;
  delegateId: string;
  choice: VoteChoice;
  castAt: string;
}

type VoteChoice = 'yes' | 'no' | 'abstain';

interface VoteResult {
  voteId: string;
  yes: number;
  no: number;
  abstain: number;
  totalEligible: number;
  passed: boolean;
  majorityRule: MajorityRule;
}
```

## Resolution Entities

### Resolution
```typescript
interface Resolution {
  resolutionId: string;     // UUID
  committeeId: string;
  authorDelegateId: string;
  status: ResolutionStatus;
  content: ResolutionContent;
  amendments: Amendment[];
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;
  approvedAt?: string;
}

type ResolutionStatus = 'draft' | 'submitted' | 'approved' | 'published' | 'passed' | 'failed';

interface ResolutionContent {
  committeeName: string;
  topic: string;
  sponsors: string[];       // country names
  signatories: string[];    // country names
  preambulatoryClause: Clause[];
  operativeClauses: OperativeClause[];
}

interface Clause {
  text: string;
}

interface OperativeClause {
  number: number;
  text: string;
  subClauses?: SubClause[];
}

interface SubClause {
  letter: string;           // 'a', 'b', 'c'
  text: string;
  subSubClauses?: SubSubClause[];
}

interface SubSubClause {
  numeral: string;          // 'i', 'ii', 'iii'
  text: string;
}

interface Amendment {
  amendmentId: string;
  resolutionId: string;
  delegateId: string;
  type: 'add' | 'modify' | 'delete';
  targetClause: number;     // operative clause number
  content: string;
  status: 'pending' | 'approved' | 'denied' | 'passed' | 'failed';
  createdAt: string;
}
```

### ValidationResult
```typescript
interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

interface ValidationError {
  section: 'header' | 'preambulatory' | 'operative' | 'spacing' | 'country';
  clauseIndex?: number;
  message: string;
  position?: { line: number; column: number };
}

interface ValidationWarning {
  section: string;
  message: string;
}
```

## Event Log Entities

### LogEvent
```typescript
interface LogEvent {
  committeeId: string;
  timestamp: string;        // ISO 8601
  type: LogEventType;
  description: string;
  metadata?: Record<string, unknown>;
}

type LogEventType =
  | 'stage_transition'
  | 'speaker_start'
  | 'speaker_end'
  | 'motion_submitted'
  | 'motion_approved'
  | 'motion_denied'
  | 'vote_started'
  | 'vote_completed'
  | 'resolution_submitted'
  | 'resolution_approved'
  | 'resolution_published'
  | 'roll_call_completed'
  | 'agenda_set'
  | 'meeting_suspended'
  | 'meeting_resumed'
  | 'meeting_adjourned';
```

## WebSocket Entities

### Connection
```typescript
interface Connection {
  connectionId: string;     // API Gateway WebSocket connection ID
  committeeId: string;
  userId?: string;
  role: Role;
  connectedAt: string;
  ttl: number;              // Unix timestamp for DynamoDB TTL
}

type Role = 'admin' | 'chair' | 'delegate' | 'observer';
```

### WebSocket Messages
```typescript
interface WSMessage {
  action: string;
  payload: unknown;
}

// Server → Client events
type ServerEvent =
  | { event: 'state_change'; payload: DebateState }
  | { event: 'timer_update'; payload: TimerState }
  | { event: 'speaker_change'; payload: SpeakerQueueState }
  | { event: 'motion_update'; payload: Motion }
  | { event: 'vote_update'; payload: Vote | VoteResult }
  | { event: 'notification'; payload: Notification }
  | { event: 'resolution_update'; payload: Resolution };
```

## Monetization Entities

### Tier
```typescript
type Tier = 'free' | 'paid' | 'premium';

interface TierConfig {
  tier: Tier;
  features: FeatureAccess;
  adConfig: AdConfig;
}

interface FeatureAccess {
  aiAdvisor: boolean;
  aiAssistant: boolean;
  chairScriptAI: boolean;
  whiteLabeling: boolean;
  adFree: boolean;
}

interface AdConfig {
  enabled: boolean;
  placement: 'bottom_banner';   // bottom of page, persistent, non-intrusive
}
```

## i18n Entities

### Translation
```typescript
interface TranslationResource {
  locale: string;           // e.g., 'en', 'fr', 'es', 'ar'
  namespace: string;        // e.g., 'common', 'debate', 'motions'
  translations: Record<string, string>;
}
```

## Auth Entities

### AuthResult
```typescript
interface AuthResult {
  accessToken: string;
  idToken: string;
  refreshToken: string;
  user: User;
}

interface TokenPayload {
  sub: string;              // userId
  email: string;
  name: string;
  'custom:role'?: string;
  tier: Tier;
}

interface CommitteeJoinResult {
  committeeId: string;
  conferenceId: string;
  committeeName: string;
  delegateId: string;
}

interface JoinMethods {
  pin: string;
  inviteLink: string;
  qrCodeDataUrl: string;
}
```

## Analytics Entities

### AnalyticsData
```typescript
interface AnalyticsData {
  committeeId: string;
  speakingTimeDistribution: ChartData[];   // pie chart: country → seconds
  proceduralContributions: ChartData[];    // bar chart: country → motion count
  substantiveContributions: StackedChartData[]; // stacked bar: country → resolutions + amendments
}

interface ChartData {
  label: string;
  value: number;
}

interface StackedChartData {
  label: string;
  resolutions: number;
  amendments: number;
}
```

## Country Database

### Country (Static JSON)
```typescript
interface Country {
  name: string;             // official name: "United States of America"
  shortName: string;        // common name: "United States"
  aliases: string[];        // ["USA", "US", "America"]
  isoCode: string;          // "US"
  unMember: boolean;
  observer: boolean;        // e.g., Palestine, Holy See
}
```
Static JSON file bundled with frontend: 193 UN member states + 2 observers with common aliases for name resolution.

## Notification Entities

### Notification
```typescript
interface Notification {
  notificationId: string;
  committeeId: string;
  type: 'breaking_news' | 'system' | 'press_article';
  title: string;
  content: string;
  authorId?: string;
  status: 'pending' | 'approved' | 'published';
  createdAt: string;
}
```
