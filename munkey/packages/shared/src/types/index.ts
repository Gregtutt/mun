// ── Auth ──
export type AuthProvider = 'google' | 'email';

export interface User {
    userId: string;
    email: string;
    name: string;
    avatarUrl?: string;
    authProvider: AuthProvider;
    createdAt: string;
}

export interface AuthResult {
    accessToken: string;
    idToken: string;
    refreshToken: string;
    user: User;
}

export interface TokenPayload {
    sub: string;
    email: string;
    name: string;
    'custom:role'?: string;
    tier: Tier;
}

export interface CommitteeJoinResult {
    committeeId: string;
    conferenceId: string;
    committeeName: string;
    delegateId: string;
}

export interface JoinMethods {
    pin: string;
    inviteLink: string;
    qrCodeDataUrl: string;
}

// ── Conference ──
export interface Conference {
    conferenceId: string;
    name: string;
    description?: string;
    startDate: string;
    endDate: string;
    createdBy: string;
    tier: Tier;
    whiteLabel?: WhiteLabelConfig;
    createdAt: string;
    updatedAt: string;
}

export interface WhiteLabelConfig {
    logoUrl?: string;
    primaryColor?: string;
    secondaryColor?: string;
    customDomain?: string;
}

// ── Committee ──
export interface Committee {
    committeeId: string;
    conferenceId: string;
    name: string;
    topic?: string;
    chairUserId?: string;
    pin: string;
    inviteLink: string;
    qrCodeUrl: string;
    currentStage: DebateStage;
    createdAt: string;
    updatedAt: string;
}

// ── Delegate ──
export type AttendanceStatus = 'not_present' | 'present' | 'present_and_voting';

export interface Delegate {
    delegateId: string;
    committeeId: string;
    userId?: string;
    countryName: string;
    displayName: string;
    attendance: AttendanceStatus;
    joinedAt: string;
    sessionScoped: boolean;
}

// ── Debate State ──
export type DebateStage =
    | 'roll_call'
    | 'agenda_setting'
    | 'gsl'
    | 'moderated_caucus'
    | 'unmoderated_caucus'
    | 'voting'
    | 'suspended'
    | 'adjourned';

export interface DebateState {
    committeeId: string;
    stage: DebateStage;
    previousStage?: DebateStage;
    suspendedSnapshot?: SuspendedSnapshot;
    currentTopic?: string;
    quorumMet: boolean;
    speakerQueue: SpeakerQueueState;
    activeMotions: Motion[];
    timerState: TimerState;
    updatedAt: string;
}

export interface SuspendedSnapshot {
    stage: DebateStage;
    speakerQueue: SpeakerQueueState;
    timerState: TimerState;
    activeMotions: Motion[];
    currentTopic?: string;
}

// ── Speaker Queue ──
export interface SpeakerQueueState {
    queueType: 'gsl' | 'caucus';
    speakers: QueuedSpeaker[];
    currentSpeakerIndex: number;
}

export interface QueuedSpeaker {
    delegateId: string;
    countryName: string;
    addedAt: string;
}

// ── Timer ──
export type TimerStatus = 'idle' | 'running' | 'paused';

export interface TimerState {
    speech: TimerInstance;
    caucus: TimerInstance;
}

export interface TimerInstance {
    status: TimerStatus;
    durationSeconds: number;
    startedAt?: string;
    pausedRemainingSeconds?: number;
}

// ── Motions ──
export type MotionType =
    | 'set_agenda'
    | 'moderated_caucus'
    | 'unmoderated_caucus'
    | 'extend_caucus'
    | 'close_debate'
    | 'suspend_meeting'
    | 'adjourn_meeting';

export type MotionStatus = 'pending' | 'approved' | 'denied' | 'voted_pass' | 'voted_fail';
export type MajorityRule = 'simple' | 'two_thirds';

export interface Motion {
    motionId: string;
    committeeId: string;
    delegateId: string;
    countryName: string;
    type: MotionType;
    topic?: string;
    totalTimeSeconds?: number;
    speakingTimeSeconds?: number;
    linkedMotionId?: string;
    status: MotionStatus;
    requiresVote: boolean;
    majorityRule: MajorityRule;
    createdAt: string;
}

// ── Voting ──
export interface Vote {
    voteId: string;
    committeeId: string;
    subject: VoteSubject;
    status: 'open' | 'closed';
    majorityRule: MajorityRule;
    createdAt: string;
    closedAt?: string;
}

export interface VoteSubject {
    type: 'motion' | 'resolution' | 'amendment';
    id: string;
    title: string;
}

export interface VoteRecord {
    voteId: string;
    delegateId: string;
    choice: VoteChoice;
    castAt: string;
}

export type VoteChoice = 'yes' | 'no' | 'abstain';

export interface VoteResult {
    voteId: string;
    yes: number;
    no: number;
    abstain: number;
    totalEligible: number;
    passed: boolean;
    majorityRule: MajorityRule;
}

// ── Resolution ──
export type ResolutionStatus = 'draft' | 'submitted' | 'approved' | 'published' | 'passed' | 'failed';

export interface Resolution {
    resolutionId: string;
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

export interface ResolutionContent {
    committeeName: string;
    topic: string;
    sponsors: string[];
    signatories: string[];
    preambulatoryClause: Clause[];
    operativeClauses: OperativeClause[];
}

export interface Clause {
    text: string;
}

export interface OperativeClause {
    number: number;
    text: string;
    subClauses?: SubClause[];
}

export interface SubClause {
    letter: string;
    text: string;
    subSubClauses?: SubSubClause[];
}

export interface SubSubClause {
    numeral: string;
    text: string;
}

export interface Amendment {
    amendmentId: string;
    resolutionId: string;
    delegateId: string;
    type: 'add' | 'modify' | 'delete';
    targetClause: number;
    content: string;
    status: 'pending' | 'approved' | 'denied' | 'passed' | 'failed';
    createdAt: string;
}

// ── Validation ──
export interface ValidationResult {
    valid: boolean;
    errors: ValidationError[];
    warnings: ValidationWarning[];
}

export interface ValidationError {
    section: 'header' | 'preambulatory' | 'operative' | 'spacing' | 'country';
    clauseIndex?: number;
    message: string;
    position?: { line: number; column: number };
}

export interface ValidationWarning {
    section: string;
    message: string;
}

// ── Event Log ──
export type LogEventType =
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

export interface LogEvent {
    committeeId: string;
    timestamp: string;
    type: LogEventType;
    description: string;
    metadata?: Record<string, unknown>;
}

// ── WebSocket ──
export type Role = 'admin' | 'chair' | 'delegate' | 'observer';

export interface Connection {
    connectionId: string;
    committeeId: string;
    userId?: string;
    role: Role;
    connectedAt: string;
    ttl: number;
}

export interface WSMessage {
    action: string;
    payload: unknown;
}

export type ServerEvent =
    | { event: 'state_change'; payload: DebateState }
    | { event: 'timer_update'; payload: TimerState }
    | { event: 'speaker_change'; payload: SpeakerQueueState }
    | { event: 'motion_update'; payload: Motion }
    | { event: 'vote_update'; payload: Vote | VoteResult }
    | { event: 'notification'; payload: Notification }
    | { event: 'resolution_update'; payload: Resolution };

// ── Monetization ──
export type Tier = 'free' | 'paid' | 'premium';

export interface TierConfig {
    tier: Tier;
    features: FeatureAccess;
    adConfig: AdConfig;
}

export interface FeatureAccess {
    aiAdvisor: boolean;
    aiAssistant: boolean;
    chairScriptAI: boolean;
    whiteLabeling: boolean;
    adFree: boolean;
}

export interface AdConfig {
    enabled: boolean;
    placement: 'bottom_banner';
}

// ── i18n ──
export interface TranslationResource {
    locale: string;
    namespace: string;
    translations: Record<string, string>;
}

// ── Analytics ──
export interface AnalyticsData {
    committeeId: string;
    speakingTimeDistribution: ChartData[];
    proceduralContributions: ChartData[];
    substantiveContributions: StackedChartData[];
}

export interface ChartData {
    label: string;
    value: number;
}

export interface StackedChartData {
    label: string;
    resolutions: number;
    amendments: number;
}

// ── Country ──
export interface Country {
    name: string;
    shortName: string;
    aliases: string[];
    isoCode: string;
    unMember: boolean;
    observer: boolean;
}

// ── Notification ──
export interface Notification {
    notificationId: string;
    committeeId: string;
    type: 'breaking_news' | 'system' | 'press_article';
    title: string;
    content: string;
    authorId?: string;
    status: 'pending' | 'approved' | 'published';
    createdAt: string;
}
