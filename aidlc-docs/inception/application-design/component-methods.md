# Component Methods — MUN-key.com Platform

Method signatures for each component. Detailed business rules will be defined in Functional Design (per-unit, CONSTRUCTION phase).

---

## Frontend Components

### FC-3: DebateEngine (XState Machine)

```
States: RollCall | AgendaSetting | GSL | ModeratedCaucus | UnmoderatedCaucus | Voting | Suspended | Adjourned

Events/Transitions:
  COMPLETE_ROLL_CALL      -> AgendaSetting     (guard: quorumMet)
  SET_AGENDA              -> GSL               (guard: topicSelected)
  START_MOD_CAUCUS        -> ModeratedCaucus   (guard: motionApproved)
  START_UNMOD_CAUCUS      -> UnmoderatedCaucus (guard: motionApproved)
  END_CAUCUS              -> GSL
  EXTEND_CAUCUS           -> (same state)      (guard: extensionApproved)
  CLOSE_DEBATE            -> Voting            (guard: motionPassed)
  COMPLETE_VOTING         -> GSL
  SUSPEND_MEETING         -> Suspended
  RESUME_MEETING          -> (previous state)
  ADJOURN_MEETING         -> Adjourned

Context:
  currentTopic: string
  quorumMet: boolean
  speakerQueue: Delegate[]
  activeMotions: Motion[]
  timerState: TimerState
```

### FC-4: TimerSystem
```
startTimer(type: 'speech' | 'caucus', durationSeconds: number): void
pauseTimer(type: 'speech' | 'caucus'): void
resetTimer(type: 'speech' | 'caucus'): void
adjustTimer(type: 'speech' | 'caucus', deltaSeconds: number): void
getTimeRemaining(type: 'speech' | 'caucus'): number
onTimerExpiry(type: 'speech' | 'caucus', callback: Function): void
syncTimerState(remoteState: TimerState): void
```

### FC-5: SpeakerQueue
```
addSpeaker(delegateId: string): void
removeSpeaker(delegateId: string): void
moveSpeakerUp(delegateId: string): void
moveSpeakerDown(delegateId: string): void
nextSpeaker(): Delegate | null
getCurrentSpeaker(): Delegate | null
getQueue(): Delegate[]
yieldFloor(yieldType: 'chair' | 'delegate' | 'questions', targetId?: string): void
```

### FC-6: MotionsPanel
```
submitMotion(motion: MotionInput): void
getAvailableMotionTypes(currentState: DebateState): MotionType[]
getPendingMotions(): Motion[]
```

### FC-7: VotingModule
```
castVote(delegateId: string, vote: 'yes' | 'no' | 'abstain'): void
getVoteResults(): VoteResult
canAbstain(delegateId: string, voteType: 'procedural' | 'substantive'): boolean
setVoteSubject(subjectType: 'motion' | 'resolution' | 'amendment', subjectId: string): void
overrideTally(yes: number, no: number, abstain: number): void
```

### FC-8: ResolutionEditor
```
createDraft(): Resolution
updateDraft(resolutionId: string, content: ResolutionContent): void
validateResolution(content: ResolutionContent): ValidationResult[]
autoFormat(content: ResolutionContent): ResolutionContent
submitToChair(resolutionId: string): void
proposeAmendment(resolutionId: string, amendment: AmendmentInput): void
```

### FC-14: RealTimeSync
```
connect(committeeId: string, token: string): void
disconnect(): void
send(event: string, payload: object): void
onMessage(event: string, handler: Function): void
getConnectionStatus(): 'connected' | 'reconnecting' | 'disconnected'
syncState(serverState: DebateState): void
```

---

## Backend Components

### BC-1: AuthService
```
authenticateGoogle(code: string): AuthResult
authenticateEmail(email: string, password: string): AuthResult
registerEmail(email: string, password: string, name: string): AuthResult
validateToken(token: string): TokenPayload
generatePIN(committeeId: string): string
validatePIN(pin: string): CommitteeJoinResult
getUserRole(userId: string, committeeId: string): Role
```

### BC-2: ConferenceService
```
createConference(input: ConferenceInput): Conference
getConference(conferenceId: string): Conference
updateConference(conferenceId: string, input: Partial<ConferenceInput>): Conference
deleteConference(conferenceId: string): void
addCommittee(conferenceId: string, input: CommitteeInput): Committee
assignChair(committeeId: string, userId: string): void
getConferenceDashboard(conferenceId: string): DashboardData
generateJoinMethods(committeeId: string): JoinMethods
```

### BC-3: DebateService
```
getDebateState(committeeId: string): DebateState
transitionState(committeeId: string, event: string, payload?: object): DebateState
validateTransition(currentState: string, event: string, context: DebateContext): boolean
broadcastStateChange(committeeId: string, newState: DebateState): void
```

### BC-4: RollCallService
```
getRollCall(committeeId: string): RollCallData
updateAttendance(committeeId: string, delegateId: string, status: AttendanceStatus): void
setAllPresent(committeeId: string): void
resetRollCall(committeeId: string): void
calculateQuorum(committeeId: string): QuorumResult
```

### BC-5: SpeakerService
```
addToQueue(committeeId: string, delegateId: string, queueType: 'gsl' | 'caucus'): void
removeFromQueue(committeeId: string, delegateId: string): void
reorderQueue(committeeId: string, delegateId: string, direction: 'up' | 'down'): void
advanceSpeaker(committeeId: string): Speaker | null
getTimerState(committeeId: string): TimerState
updateTimerState(committeeId: string, timerState: TimerState): void
```

### BC-6: MotionService
```
submitMotion(committeeId: string, input: MotionInput): Motion
approveMotion(committeeId: string, motionId: string): void
denyMotion(committeeId: string, motionId: string): void
getAvailableMotionTypes(committeeId: string): MotionType[]
getPendingMotions(committeeId: string): Motion[]
```

### BC-7: VotingService
```
initiateVote(committeeId: string, subject: VoteSubject): Vote
recordVote(committeeId: string, voteId: string, delegateId: string, vote: VoteChoice): void
calculateResult(committeeId: string, voteId: string): VoteResult
getVotingEligibility(committeeId: string): DelegateEligibility[]
```

### BC-8: ResolutionService
```
createResolution(committeeId: string, input: ResolutionInput): Resolution
updateResolution(resolutionId: string, content: ResolutionContent): Resolution
submitForApproval(resolutionId: string): void
approveResolution(resolutionId: string): void
createAmendment(resolutionId: string, input: AmendmentInput): Amendment
validateResolution(content: ResolutionContent): ValidationResult[]
```

### BC-9: AIService
```
uploadROP(conferenceId: string, file: Buffer, filename: string): ROPDocument
queryAdvisor(committeeId: string, question: string, context: DebateContext): AIResponse
queryAssistant(committeeId: string, question: string): AIResponse
generateScript(committeeId: string, context: DebateContext): string
checkPaidAccess(userId: string): boolean
```

### BC-10: WebSocketService
```
handleConnect(connectionId: string, committeeId: string, userId: string): void
handleDisconnect(connectionId: string): void
broadcastToCommittee(committeeId: string, event: string, payload: object): void
sendToConnection(connectionId: string, event: string, payload: object): void
getActiveConnections(committeeId: string): Connection[]
```

### BC-11: ExportService
```
generateDebateLogPDF(committeeId: string): Buffer
generateResolutionPDF(resolutionId: string): Buffer
getParticipationAnalytics(committeeId: string): AnalyticsData
```

### BC-13: MonetizationService
```
getUserTier(userId: string): Tier
checkFeatureAccess(userId: string, feature: string): boolean
getAdConfig(tier: Tier): AdConfig
```

---

## Data Layer

### DL-1: Repository Interfaces
```
ConferenceRepository:
  create(conference: Conference): Conference
  findById(id: string): Conference | null
  update(id: string, data: Partial<Conference>): Conference
  delete(id: string): void
  findByUserId(userId: string): Conference[]

CommitteeRepository:
  create(committee: Committee): Committee
  findById(id: string): Committee | null
  findByConferenceId(conferenceId: string): Committee[]
  findByPIN(pin: string): Committee | null
  update(id: string, data: Partial<Committee>): Committee

DelegateRepository:
  create(delegate: Delegate): Delegate
  findByCommitteeId(committeeId: string): Delegate[]
  updateAttendance(id: string, status: AttendanceStatus): void
  findById(id: string): Delegate | null

DebateStateRepository:
  save(committeeId: string, state: DebateState): void
  get(committeeId: string): DebateState | null

ResolutionRepository:
  create(resolution: Resolution): Resolution
  findById(id: string): Resolution | null
  findByCommitteeId(committeeId: string): Resolution[]
  update(id: string, data: Partial<Resolution>): Resolution

VoteRepository:
  create(vote: Vote): Vote
  findById(id: string): Vote | null
  recordVote(voteId: string, delegateId: string, choice: VoteChoice): void
  getResults(voteId: string): VoteResult

MotionRepository:
  create(motion: Motion): Motion
  findPendingByCommitteeId(committeeId: string): Motion[]
  updateStatus(id: string, status: MotionStatus): void

EventLogRepository:
  append(committeeId: string, event: LogEvent): void
  findByCommitteeId(committeeId: string): LogEvent[]

ConnectionRepository:
  save(connection: Connection): void
  delete(connectionId: string): void
  findByCommitteeId(committeeId: string): Connection[]
```
