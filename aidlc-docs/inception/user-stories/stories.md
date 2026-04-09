# User Stories — MUN-key.com Platform

All stories use BDD-style (Given/When/Then) acceptance criteria. Error scenarios are included as acceptance criteria within each story. Stories are organized by epic at coarse granularity (one story per debate stage or feature area).

---

## Epic 1: Conference & Committee Management

### US-1.1: Admin Creates and Manages a Conference
**As** an Admin/Organizer,
**I want to** create a conference with multiple committees, assign chairs, and configure settings,
**So that** the entire MUN event is structured and ready for delegates to join.

**Acceptance Criteria:**
- Given I am logged in as an Admin, when I create a new conference, then I can set the conference name, dates, and description.
- Given a conference exists, when I add a committee, then I can set the committee name, topic, and assign a chair by email.
- Given a conference with committees, when I view the conference dashboard, then I see all committees with their current stage, active topic, and delegate count.
- Given a committee has a chair assigned, when the chair logs in, then they see the committee in their dashboard ready to manage.
- Given I am an Admin, when I generate join methods for a committee, then the system produces a unique invite link, PIN code, and QR code.
- Given I try to create a conference without a name, when I submit, then the system shows a validation error.

---

### US-1.2: Admin Monitors Cross-Committee Progress
**As** an Admin/Organizer,
**I want to** see all committees' status in a single dashboard with drill-down capability,
**So that** I can monitor the overall conference progress and intervene if needed.

**Acceptance Criteria:**
- Given I am an Admin with an active conference, when I open the conference dashboard, then I see each committee's current debate stage, active speaker, and time remaining.
- Given I see a committee in the dashboard, when I click on it, then I navigate to that committee's detailed view.
- Given a committee transitions to a new stage, when I am viewing the dashboard, then the status updates in real-time.

---

## Epic 2: Authentication & User Management

### US-2.1: User Registers and Authenticates
**As** a user,
**I want to** sign in with Google or email/password and access my previous MUN sessions,
**So that** I have a persistent account with session history across devices.

**Acceptance Criteria:**
- Given I am a new user, when I click "Sign in with Google", then I am authenticated via OAuth 2.0 and my account is created.
- Given I am a new user, when I register with email/password, then I receive a verification email and can log in after confirming.
- Given I am logged in, when I view my dashboard, then I see a list of my past and current conferences/committees.
- Given I enter invalid credentials, when I submit, then I see a clear error message without exposing internal details.
- Given I am logged in, when I log out, then my session is invalidated server-side.

---

### US-2.2: Delegate Joins a Committee Session
**As** a delegate,
**I want to** join a committee using a QR code, invite link, or PIN code,
**So that** I can quickly enter the session without complex setup.

**Acceptance Criteria:**
- Given I have a PIN code, when I enter it on the join page, then I am added to the committee as a delegate.
- Given I have an invite link, when I open it, then I am directed to the committee and prompted to select my country.
- Given I scan a QR code, when my device opens the link, then I am directed to the committee join flow.
- Given I enter an invalid or expired PIN, when I submit, then I see an error message indicating the PIN is invalid.
- Given I am not logged in, when I join via PIN, then I can participate without an account (session-scoped).
- Given I am logged in, when I join via PIN, then the session is linked to my account history.

---

## Epic 3: Roll Call & Attendance

### US-3.1: Chair Conducts Roll Call
**As** a Chair,
**I want to** conduct roll call and have the system track attendance and calculate quorum,
**So that** I know which delegates are present and whether we have enough to proceed.

**Acceptance Criteria:**
- Given I am a Chair in a committee, when I open roll call, then I see all assigned countries listed alphabetically.
- Given roll call is open, when a delegate marks themselves "Present" or "Present and Voting", then their status updates in real-time on my dashboard.
- Given delegates have responded, when I view the attendance summary, then I see the count of Present, Present and Voting, and Not Present, plus whether quorum (2/3) is met.
- Given I want to expedite, when I click "Set All to Present", then all delegates are marked Present.
- Given I start a new session day, when I click "Reset Roll Call", then all attendance is cleared.
- Given quorum is not met, when I view the dashboard, then the system displays a warning that quorum is insufficient.

---

## Epic 4: Agenda Setting

### US-4.1: Committee Sets the Agenda
**As** a Chair,
**I want to** open the floor for agenda-setting motions, let delegates propose topics, and run a vote,
**So that** the committee democratically selects which topic to debate.

**Acceptance Criteria:**
- Given roll call is complete and quorum is met, when I open agenda setting, then delegates can submit topic proposals.
- Given topics are proposed, when I entertain a motion to set the agenda, then the system initiates a vote on the proposed topic.
- Given a vote is held, when simple majority is reached, then the chosen topic is set and displayed on all participants' screens.
- Given the agenda is set, when the system transitions, then the debate moves to the General Speakers' List stage.
- Given no topics are proposed, when I try to set the agenda, then the system prompts that at least one topic must be proposed.

---

## Epic 5: General Speakers' List (GSL)

### US-5.1: Chair Manages the General Speakers' List
**As** a Chair,
**I want to** manage the GSL with a speaker queue, speech timers, and yield options,
**So that** debate proceeds in an orderly fashion with fair speaking time.

**Acceptance Criteria:**
- Given the agenda is set, when debate begins, then the GSL is the default debate mode.
- Given the GSL is active, when a delegate requests to speak, then they are added to the queue.
- Given a delegate is speaking, when I start the timer, then a configurable countdown (default 60–120 sec) is visible to all participants.
- Given a delegate finishes speaking, when they yield (to chair, to another delegate, or to questions), then the system handles the yield appropriately and advances to the next speaker.
- Given the current speaker's time expires, when the timer reaches zero, then an alert sounds and the system prompts to move to the next speaker.
- Given no more speakers are in the queue, when I view the dashboard, then the system suggests proceeding to motions or voting.
- Given I want to reorder the queue, when I use the up/down controls, then the speaker order updates in real-time.

---

## Epic 6: Motions & Caucuses

### US-6.1: Delegates Submit and Chair Manages Motions
**As** a Chair,
**I want to** receive, approve/deny, and execute motions from delegates including moderated and unmoderated caucuses,
**So that** the debate format can shift according to parliamentary procedure.

**Acceptance Criteria:**
- Given the floor is open, when a delegate submits a motion, then it appears in my motions panel with delegate name, motion type, topic, and proposed duration.
- Given a motion for moderated caucus is approved, when I set total time and speaking time, then the system creates a dynamic speaker queue with individual timers and a total caucus countdown.
- Given a motion for unmoderated caucus is approved, when I set the duration, then a countdown timer is displayed to all participants.
- Given a caucus is active, when a delegate motions to extend, then the extension motion links to the active caucus and inherits its topic.
- Given a motion to close debate is approved and passes vote, when the vote concludes, then the system transitions to voting procedures.
- Given a motion to suspend meeting is approved, when executed, then the session is paused with state preserved.
- Given a motion to adjourn meeting is approved, when executed, then the session ends and the debate log is finalized.
- Given the floor is not open, when a delegate tries to submit a motion, then the system prevents submission with an explanation.
- Given the current debate stage, when a delegate views available motions, then only contextually valid motion types are shown.
- Given a motion requires a vote, when the chair puts it to a vote, then the system applies the correct majority rule (simple or two-thirds per ROP).

---

## Epic 7: Voting Procedures

### US-7.1: Committee Votes on Resolutions and Motions
**As** a Chair,
**I want to** initiate and manage voting on motions, draft resolutions, and amendments with proper procedural rules,
**So that** outcomes are recorded accurately and majority rules are enforced.

**Acceptance Criteria:**
- Given debate is closed on a topic, when I initiate voting, then the system transitions to voting procedure mode.
- Given voting is active, when delegates cast votes (Yes/No/Abstain), then their votes are recorded individually (roll call voting).
- Given a delegate marked "Present and Voting" during roll call, when they try to abstain on a substantive vote, then the system prevents the abstention.
- Given all votes are cast, when I close voting, then the system calculates the result applying the correct majority rule from ROP.
- Given a resolution passes, when the result is displayed, then a confetti celebration is triggered.
- Given I need a quick hand vote, when I use manual override, then I can directly input Yes/No/Abstain tallies.
- Given multiple items are on the floor, when I initiate a vote, then I can select which specific motion, resolution, or amendment is being voted on.
- Given a delegate has not joined the session, when voting occurs, then they are excluded from the vote count.

---

## Epic 8: Resolutions & Amendments

### US-8.1: Delegates Draft, Validate, and Submit Resolutions
**As** a Delegate,
**I want to** draft resolutions with automatic formatting validation, submit them to the chair, and propose amendments,
**So that** my resolutions follow proper MUN format and can be presented to the committee.

**Acceptance Criteria:**
- Given I am in an unmoderated caucus, when I open the resolution editor, then I can draft a resolution with header, preambulatory clauses, and operative clauses.
- Given I have written a resolution, when the validation algorithm runs, then it checks: header completeness (committee, topic, sponsors, signatories), preambulatory phrase recognition and comma endings, operative phrase recognition with sequential numbering and sub-clause hierarchy, spacing/line breaks, and country name capitalization.
- Given validation finds errors, when I view the resolution, then errors are highlighted in red inline with descriptive tooltips.
- Given my resolution is valid, when I click "Submit to Chair", then the chair receives it for review.
- Given I want to amend an existing resolution, when I propose an amendment, then the system tracks the amendment linked to the original resolution.
- Given the chair approves my resolution, when it is published, then the live formatted version is displayed to the entire committee.
- Given I misspell a country name, when validation runs, then the misspelled name is highlighted in red.
- Given the auto-formatter runs, when I view the output, then headers are bold/italic as specified, clauses are properly indented (main: 0, sub-clause: 2 spaces, sub-sub: 4 spaces), and punctuation follows semicolon/period rules.

---

## Epic 9: Chair Tools & AI Advisor

### US-9.1: Chair Uses Dashboard Tools and AI Advisor
**As** a Chair,
**I want to** have a unified dashboard with timers, queue management, motion controls, voting panel, AI advisor, and script screen,
**So that** I can manage all aspects of debate from one interface without switching tools.

**Acceptance Criteria:**
- Given I am a Chair in an active session, when I view my dashboard, then I see dual timers (speech + caucus), speaker queue, motions panel, and voting controls.
- Given I need ROP guidance, when I query the AI advisor (e.g., "Is this motion in order now?"), then the AI responds based on the uploaded ROP document and current debate context.
- Given I need a script line, when I open the chair script screen, then I see contextual pre-written or AI-generated lines appropriate to the current debate stage (e.g., "The delegate of [Country], you have the floor for [time].").
- Given I am a first-time chair with Guided Mode enabled, when I enter each debate stage, then the system provides step-by-step prompts explaining what to do next and suggested script lines.
- Given the AI service is unavailable, when I query the advisor, then the system shows a graceful error message and core debate features continue working.
- Given I am on the free tier, when I try to use the AI advisor, then the system prompts me to upgrade to a paid plan.

---

## Epic 10: Delegate AI Assistant

### US-10.1: Delegate Asks AI Questions About Procedure
**As** a Delegate,
**I want to** ask the AI assistant questions about MUN procedure and the current ROP,
**So that** I understand what's happening and what actions I can take.

**Acceptance Criteria:**
- Given I am a delegate in an active session, when I open the AI assistant, then I can type questions in natural language.
- Given I ask "What motions are in order right now?", when the AI responds, then it lists only the motions valid for the current debate stage based on the uploaded ROP.
- Given I ask "What percentage of votes are needed to pass this motion?", when the AI responds, then it provides the correct threshold from the ROP.
- Given I ask a general MUN question, when the AI responds, then it provides an accurate educational answer.
- Given I am on the free tier, when I try to use the AI assistant, then the system prompts me to upgrade to a paid plan.
- Given the AI service is unavailable, when I try to ask a question, then I see a friendly error message.

---

## Epic 11: Observer/Press Features

### US-11.1: Observer/Press Covers Committee Proceedings
**As** an Observer/Press member,
**I want to** view live debate progress, submit press articles, and send breaking news notifications,
**So that** I can cover committee proceedings and create engagement.

**Acceptance Criteria:**
- Given I join as Observer/Press, when I view the committee, then I see the live debate feed (current stage, active speaker, motions, time remaining) in read-only mode.
- Given I want to write an article, when I submit a press article/note, then it is sent to the chair for review.
- Given I want to send breaking news, when I submit a notification, then it is queued for chair approval before being displayed to the committee.
- Given the chair approves my breaking news, when it is published, then all committee participants see the notification.
- Given I try to submit a motion or vote, when I attempt the action, then the system prevents it with a message explaining my role is view-only for debate actions.

---

## Epic 12: Display, Themes & Projector Mode

### US-12.1: Users Customize Display and Use Projector Mode
**As** a Chair,
**I want to** switch themes, enable projector/mirror mode for the audience, and have a mobile-friendly interface,
**So that** the committee room display is professional and accessible on all devices.

**Acceptance Criteria:**
- Given I am in a session, when I switch themes, then the UI updates to the selected color scheme (Default/Purple, Classic/Blue, Forest/Green, Ocean/Cyan).
- Given I enable projector/mirror mode, when the projector view opens, then it shows only the timer, current speaker, and queue without any administrative controls.
- Given I am on a mobile device, when I access the platform, then the layout is responsive and all core features are usable with touch controls.
- Given I am a Chair on a tablet, when I manage the session, then the sidebar and dialogs are optimized for touch interaction.

---

## Epic 13: Monetization & White-Labeling

### US-13.1: Platform Enforces Free and Paid Tier Boundaries
**As** a platform user,
**I want to** access core debate features for free (with ads) and unlock AI features and ad-free experience by upgrading,
**So that** I can choose the plan that fits my needs.

**Acceptance Criteria:**
- Given I am on the free tier, when I use the platform, then ads are displayed in non-intrusive locations.
- Given I am on the free tier, when I try to access AI features (advisor, delegate assistant, chair script AI), then I see an upgrade prompt.
- Given I upgrade to paid tier, when I use the platform, then ads are removed and AI features are unlocked.
- Given I am an Admin on a premium plan, when I configure white-labeling, then I can set custom logos, colors, and domain for my conference.
- Given a delegate joins a white-labeled conference, when they view the platform, then they see the custom branding.

---

## Epic 14: Internationalization (i18n)

### US-14.1: Platform Supports Multiple Languages
**As** a user,
**I want to** use the platform in my preferred language with accurate translations,
**So that** language is not a barrier to participation.

**Acceptance Criteria:**
- Given the platform launches, when I select a language, then all UI text switches to the selected language.
- Given a string has no translation in my selected language, when it is displayed, then the English fallback is shown.
- Given the translation agent runs, when it translates content, then translations are contextually accurate to MUN terminology.
- Given I switch languages mid-session, when the UI updates, then all static text changes but dynamic content (delegate names, resolution text) remains unchanged.

---

## Epic 15: Record Keeping & Export

### US-15.1: System Generates Debate Log and Exports as PDF
**As** a Chair or Admin,
**I want to** have an automatically generated debate log with participation analytics and export it as PDF,
**So that** I have a complete record for conference archives.

**Acceptance Criteria:**
- Given a session is active, when events occur (timer starts, speakers conclude, motions raised, votes taken), then they are automatically logged chronologically.
- Given I view the debate log, when I open analytics, then I see speaking time distribution (pie chart), procedural contributions (bar chart), and substantive contributions (stacked bar chart).
- Given I want to export, when I click "Export as PDF", then a formatted PDF is generated containing the full debate log, voting results, and resolution texts.
- Given a session is adjourned, when the log is finalized, then no further entries can be added.

---

## Persona-Story Mapping

| Persona | Stories |
|---|---|
| Admin/Organizer (Fatima) | US-1.1, US-1.2, US-2.1, US-13.1, US-14.1, US-15.1 |
| Chair (Omar) | US-2.1, US-3.1, US-4.1, US-5.1, US-6.1, US-7.1, US-9.1, US-12.1, US-14.1, US-15.1 |
| Delegate (Lina) | US-2.1, US-2.2, US-3.1, US-4.1, US-5.1, US-6.1, US-7.1, US-8.1, US-10.1, US-12.1, US-14.1 |
| Observer/Press (Karim) | US-2.1, US-2.2, US-11.1, US-12.1, US-14.1 |
