# Business Rules — Unit 2: Application

## Overview
All validation rules, state transition guards, majority calculations, and business constraints for the MUN-key.com platform.

---

## BR-1: Debate State Machine Rules

### BR-1.1: State Transitions
| From | Event | To | Guard |
|---|---|---|---|
| roll_call | COMPLETE_ROLL_CALL | agenda_setting | quorumMet (2/3 of delegates present) |
| agenda_setting | SET_AGENDA | gsl | topicSelected (vote passed) |
| gsl | START_MOD_CAUCUS | moderated_caucus | motionApproved by chair |
| gsl | START_UNMOD_CAUCUS | unmoderated_caucus | motionApproved by chair |
| moderated_caucus | END_CAUCUS | gsl | timer expired OR chair ends |
| unmoderated_caucus | END_CAUCUS | gsl | timer expired OR chair ends |
| moderated_caucus | EXTEND_CAUCUS | moderated_caucus | extensionApproved (vote) |
| unmoderated_caucus | EXTEND_CAUCUS | unmoderated_caucus | extensionApproved (vote) |
| gsl | CLOSE_DEBATE | voting | motionPassed (2/3 majority) |
| voting | COMPLETE_VOTING | gsl | all votes tallied |
| *any* | SUSPEND_MEETING | suspended | chair action |
| suspended | RESUME_MEETING | *previous* | chair action, full sub-state restored |
| *any* | ADJOURN_MEETING | adjourned | chair action (final, irreversible) |

### BR-1.2: Suspend/Resume
- On SUSPEND: capture full snapshot (stage, speaker queue with current index, timer state with remaining time, active motions, current topic)
- On RESUME: restore exact snapshot — same speaker active, same timer remaining, same queue order
- Adjourned is a terminal state — no transitions out

### BR-1.3: Invalid Transitions
- Any transition not listed above is rejected
- Cannot transition from `adjourned` to any state
- Cannot skip stages (e.g., roll_call → gsl without agenda_setting)

## BR-2: Quorum Rules

### BR-2.1: Quorum Calculation
```
quorumThreshold = ceil(totalDelegates * 2/3)
quorumMet = (presentCount + presentAndVotingCount) >= quorumThreshold
```
- `totalDelegates`: all delegates assigned to the committee
- `presentCount`: delegates marked "present"
- `presentAndVotingCount`: delegates marked "present_and_voting"
- `not_present` delegates are excluded from quorum count

### BR-2.2: Quorum Enforcement
- Debate cannot proceed past roll_call without quorum
- Quorum is checked once at roll call completion, not continuously during debate

## BR-3: Voting Rules

### BR-3.1: Majority Calculation
```
Simple majority:    passed = yesCount > noCount
Two-thirds majority: passed = yesCount >= ceil((yesCount + noCount) * 2/3)
```
- Abstentions are NOT counted toward the total for majority calculation
- Only "yes" and "no" votes determine the outcome

### BR-3.2: Abstention Restriction
- Delegates marked "present_and_voting" during roll call CANNOT abstain on substantive votes
- Substantive votes: resolutions, amendments
- Procedural votes: motions — all delegates may abstain
- System must enforce this at both frontend (disable abstain button) and backend (reject vote)

### BR-3.3: Vote Eligibility
- Only delegates with attendance status `present` or `present_and_voting` may vote
- Delegates with `not_present` status are excluded from vote count and cannot cast votes
- Manual override (hand vote tally) bypasses individual recording — chair enters totals directly

### BR-3.4: Motion Majority Rules
| Motion Type | Majority Rule |
|---|---|
| set_agenda | simple |
| moderated_caucus | simple (chair approval, no vote unless contested) |
| unmoderated_caucus | simple (chair approval, no vote unless contested) |
| extend_caucus | simple |
| close_debate | two_thirds |
| suspend_meeting | simple |
| adjourn_meeting | simple |

## BR-4: Motion Ordering Rules

### BR-4.1: Context-Aware Motion Availability
| Current Stage | Available Motions |
|---|---|
| roll_call | none |
| agenda_setting | set_agenda |
| gsl | moderated_caucus, unmoderated_caucus, close_debate, suspend_meeting, adjourn_meeting |
| moderated_caucus | extend_caucus, suspend_meeting, adjourn_meeting |
| unmoderated_caucus | extend_caucus, suspend_meeting, adjourn_meeting |
| voting | suspend_meeting, adjourn_meeting |
| suspended | none (only RESUME available) |
| adjourned | none |

### BR-4.2: Motion Submission Rules
- Delegates can only submit motions when the floor is open (chair has not closed submissions)
- Chair approves/denies motions — approval is required before execution
- Motions requiring a vote: set_agenda, close_debate, extend_caucus (when contested)
- Motions not requiring a vote: moderated_caucus, unmoderated_caucus (chair discretion), suspend_meeting, adjourn_meeting

### BR-4.3: Extend Caucus Rules
- Extend caucus motion must link to the active or most recently concluded caucus
- Inherits the topic from the parent caucus
- Chair sets new duration for the extension

## BR-5: Speaker Queue Rules

### BR-5.1: Queue Management
- Delegates added to queue in order of request
- Chair can reorder (move up/down)
- Chair can remove delegates from queue
- Auto-advance: when current speaker's time expires or yields, next speaker becomes active
- "No more speakers" detection: when queue is empty, system suggests proceeding to motions/voting

### BR-5.2: Yield Rules
| Yield Type | Behavior |
|---|---|
| yield_to_chair | Remaining time forfeited, advance to next speaker |
| yield_to_delegate | Remaining time transferred to specified delegate (one-time, cannot re-yield) |
| yield_to_questions | Remaining time used for Q&A from other delegates |

### BR-5.3: Moderated Caucus Speaker Queue
- Dynamic queue created when caucus starts
- Individual speaking time per delegate (from motion parameters)
- Total caucus time countdown runs concurrently
- When total time expires, caucus ends regardless of remaining speakers

## BR-6: Resolution Validation Algorithm

### BR-6.1: Phrase Lists
Base list of ~30 standard preambulatory phrases and ~30 operative phrases hardcoded. Chairs can add custom phrases per conference. Validation checks that phrases appear in the correct section (preambulatory vs operative) and at the correct indentation level.

**Preambulatory Phrases (base list):**
Affirming, Alarmed by, Approving, Aware of, Bearing in mind, Believing, Cognizant of, Concerned, Confident, Contemplating, Convinced, Declaring, Deeply concerned, Deeply conscious, Deeply convinced, Deeply disturbed, Deeply regretting, Desiring, Emphasizing, Expecting, Expressing its appreciation, Fulfilling, Fully aware, Further deploring, Further recalling, Guided by, Having adopted, Having considered, Having examined, Having received, Keeping in mind, Noting with concern, Noting with satisfaction, Observing, Reaffirming, Realizing, Recalling, Recognizing, Referring, Seeking, Taking into account, Taking note, Viewing with appreciation, Welcoming

**Operative Phrases (base list):**
Accepts, Affirms, Approves, Authorizes, Calls upon, Condemns, Confirms, Congratulates, Decides, Declares, Demands, Deplores, Designates, Draws attention, Emphasizes, Encourages, Endorses, Expresses its appreciation, Expresses its hope, Further invites, Further proclaims, Further recommends, Further requests, Further resolves, Has resolved, Invites, Notes, Proclaims, Reaffirms, Recommends, Regrets, Reminds, Requests, Solemnly affirms, Strongly condemns, Suggests, Supports, Takes note, Transmits, Trusts, Urges

### BR-6.2: Header Validation
- Committee name: required, bold, single line
- Topic: required, italic, single line
- Sponsors: at least 1 required, valid country names from country database
- Signatories: optional, valid country names
- No duplicate countries across sponsors + signatories
- Errors: missing committee/topic, invalid/missing sponsor, duplicate or misspelled country name

### BR-6.3: Preambulatory Clause Validation
- Must start with recognized preambulatory phrase (base list + conference custom phrases)
- Phrase must be at correct indentation (no indent for main clauses)
- Must end with comma (not period, not semicolon)
- Each clause on new line, no extra blank lines
- Errors: missing/invalid phrase, wrong ending punctuation, wrong section placement

### BR-6.4: Operative Clause Validation
- Must start with recognized operative phrase (base list + conference custom phrases)
- Numbered sequentially: 1., 2., 3., ...
- Sub-clauses: (a), (b), (c) — indented 2 spaces
- Sub-sub-clauses: (i), (ii), (iii) — indented 4 spaces
- Phrase location and indentation checked (operative phrases only in operative section, at correct indent level)
- Last operative clause ends with period, all others with semicolon
- Each clause/sub-clause on new line
- Errors: missing/incorrect phrase, numbering errors, wrong punctuation, wrong indentation

### BR-6.5: Spacing & Line Breaks
- Header → 1 blank line → Preambulatory → 1 blank line → Operative
- No extra blank lines between clauses
- Normalize spacing and indentation
- Errors: extra blank lines, improper indentation

### BR-6.6: Country Name Validation
- All country names checked against static country database (including aliases)
- Correct capitalization enforced
- Misspelled names highlighted as errors

### BR-6.7: Auto-Formatter (Moderate)
The auto-formatter corrects:
- Spacing, indentation, and numbering
- Clause-ending punctuation (commas for preambulatory, semicolons for operative, period for last operative)
- Does NOT change clause text content, country names, or phrase casing

## BR-7: Timer Rules

### BR-7.1: Hybrid Timer Sync
- Server stores: startedAt timestamp, durationSeconds, status (running/paused/idle), pausedRemainingSeconds
- Server broadcasts state changes: start, pause, reset, adjust
- Clients calculate remaining time locally: `remaining = duration - (now - startedAt)`
- On pause: server records `pausedRemainingSeconds`
- On resume: server sets new `startedAt = now`, `durationSeconds = pausedRemainingSeconds`
- Timer expiry detected client-side, confirmed by server

### BR-7.2: Dual Timer System
- Speech timer: individual delegate speaking time
- Caucus timer: total caucus duration (moderated or unmoderated)
- Both can run simultaneously during moderated caucus
- Speech timer resets per speaker; caucus timer is continuous

### BR-7.3: Timer Controls (Chair Only)
- Start, pause, reset
- Quick-adjust: +/- 15 seconds, +/- 30 seconds
- Custom duration setting before start

## BR-8: PIN Code Rules

### BR-8.1: PIN Generation
- 6-digit numeric code (000000–999999)
- Generated per committee at creation time
- Valid for the entire conference duration
- Reusable — same PIN works for multiple delegates joining the same committee

### BR-8.2: PIN Validation
- Check PIN exists and maps to an active committee
- Check conference is not ended/archived
- If user is authenticated: link delegate to user account
- If user is not authenticated: create session-scoped delegate (no account)

## BR-9: Monetization Rules

### BR-9.1: Tier Access Control
| Feature | Free | Paid | Premium |
|---|---|---|---|
| Core debate features | Yes | Yes | Yes |
| AI Advisor (Chair) | No | Yes | Yes |
| AI Assistant (Delegate) | No | Yes | Yes |
| Chair Script AI | No | Yes | Yes |
| Ad-free experience | No | Yes | Yes |
| White-labeling | No | No | Yes |

### BR-9.2: Enforcement
- Frontend: check cached tier from JWT claims, show/hide UI elements, show upgrade prompt for gated features
- Backend: authoritative gate — Lambda checks tier before processing any AI request, returns 403 with upgrade message if not authorized
- Both layers must agree — frontend is optimistic, backend is authoritative

### BR-9.3: Ad Placement
- Free tier: bottom banner ad, persistent, non-intrusive
- Paid/Premium: no ads

## BR-10: WebSocket & Real-Time Rules

### BR-10.1: Connection Lifecycle
- On connect: validate JWT, store connection in DynamoDB with TTL (24h)
- On disconnect: remove connection from DynamoDB
- Room-based broadcasting: all connections for a committeeId receive broadcasts

### BR-10.2: Fallback Strategy
1. WebSocket (primary): attempt connection
2. If fails after 3 retries (5-second intervals): fall back to SSE
3. If SSE fails: fall back to polling (30-second intervals)
4. Show connection status indicator to user (connected/reconnecting/disconnected)
5. On reconnect: sync full debate state from server

### BR-10.3: Broadcast Events
- State transitions, timer updates, speaker changes, motion updates, vote updates, notifications, resolution updates
- All broadcasts include timestamp for ordering

## BR-11: Role-Based Access Rules

### BR-11.1: Permission Matrix
| Action | Admin | Chair | Delegate | Observer |
|---|---|---|---|---|
| Create conference | Yes | No | No | No |
| Manage committees | Yes | Own committee | No | No |
| Control timers | No | Yes | No | No |
| Manage speaker queue | No | Yes | No | No |
| Approve/deny motions | No | Yes | No | No |
| Initiate voting | No | Yes | No | No |
| Submit motions | No | No | Yes | No |
| Cast votes | No | No | Yes | No |
| Submit resolutions | No | No | Yes | No |
| View debate (live) | Yes | Yes | Yes | Yes |
| Submit press articles | No | No | No | Yes |
| Send breaking news | No | No | No | Yes |
| Use AI features | No | Yes (paid) | Yes (paid) | No |

## BR-12: Event Log Rules

### BR-12.1: Captured Events (High-Level)
- Stage transitions (with from/to stages)
- Speaker starts and ends (with country name and duration)
- Motion outcomes (submitted, approved, denied, voted)
- Vote results (yes/no/abstain counts, passed/failed)
- Roll call completion (quorum status)
- Agenda set (topic name)
- Meeting suspended/resumed/adjourned

### BR-12.2: Log Immutability
- Events are append-only — no editing or deletion
- After adjournment, log is finalized — no further entries
- Each event has a server-side timestamp for ordering

## BR-13: Guided Mode Rules

### BR-13.1: Behavior
- Inline tooltips/popovers appear at each stage transition
- Content: step-by-step instructions for the current stage + suggested script lines
- Dismissible per tooltip — system remembers dismissed state (localStorage)
- Can be toggled on/off globally in DisplaySettings
- Only shown to chairs (not delegates or observers)
