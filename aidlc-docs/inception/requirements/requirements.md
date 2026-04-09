# MUN-key.com Platform — Requirements Document

## Intent Analysis Summary

- **User Request**: Build a web platform for Model United Nations (MUN) that simulates and manages the entire flow of debate, integrating custom Rules of Procedure (ROP), debate tracking, AI guidance, timers, and chair support tools. Restart from scratch, host on AWS, explore monetization.
- **Request Type**: New Project (Greenfield — rebuilding existing browser-based platform)
- **Scope Estimate**: System-wide — full-stack real-time web platform with 11 major feature areas
- **Complexity Estimate**: Complex — real-time collaboration, AI integration, role-based access, parliamentary procedure engine, multi-committee conferences, monetization, i18n

---

## 1. Functional Requirements

### 1.1 User Roles & Authentication

**FR-1.1.1 User Roles**
The system shall support four distinct roles:
- **Admin/Organizer**: Creates conferences, assigns chairs to committees, manages overall conference settings, views cross-committee dashboard
- **Chair**: Manages debate flow within a committee — controls timers, approves motions, manages speaker queues, controls voting, uses AI advisor
- **Delegate**: Participates in debate — submits motions, votes, speaks, submits resolutions/amendments
- **Observer/Press**: Views debate progress live, submits press articles/notes (visible to chair), sends "breaking news" notifications to committee

**FR-1.1.2 Authentication**
- Google social login (primary)
- Email/password registration (secondary option)
- Authenticated users can view previous MUN sessions and manage their account
- PIN-based session join for delegates entering a specific committee (no account required to join)
- QR code, invite link, and PIN code as join methods for committee sessions

**FR-1.1.3 Session History**
- Authenticated users shall see a list of their past and current conferences/committees
- Session data persists server-side, accessible from any device

### 1.2 Conference & Committee Management

**FR-1.2.1 Conference Structure**
- Admin/Organizer creates a conference (e.g., "HMUN 2026")
- Multiple committees can exist under one conference (e.g., GA, Security Council, ECOSOC)
- Cross-committee visibility: organizers and optionally delegates can see other committees' status/progress
- Each committee has its own chair(s), delegate roster, agenda, and debate flow

**FR-1.2.2 Committee Setup**
- Chair or Admin assigns countries/delegations to a committee
- Pre-loaded smart country database (all UN member states + non-member observers)
- Alias resolution for country names (e.g., "USA" → "United States of America")
- Delegates join via QR code, invite link (unique URL), or PIN code

**FR-1.2.3 Conference Dashboard**
- Admin/Organizer sees all committees' current stage, active topics, and progress at a glance
- Drill-down into individual committee views

### 1.3 Debate Flow Engine

The system must implement the standard MUN debate flow as a state machine with the following stages, in order:

**FR-1.3.1 Roll Call (Stage 1)**
- Chair initiates roll call
- Delegates mark themselves as "Present" (may abstain in substantive votes) or "Present and Voting" (cannot abstain)
- System records attendance and calculates quorum automatically (2/3 threshold)
- Bulk actions: "Set All to Present", "Reset Roll Call"

**FR-1.3.2 Setting the Agenda (Stage 2)**
- Motion to set the agenda is opened
- Delegates propose topics
- Chair entertains motions, voting occurs (simple majority)
- Chosen agenda topic is set and displayed on screen

**FR-1.3.3 General Speakers' List — GSL (Stage 3)**
- Default debate mode once agenda is set
- Delegates added to the GSL queue
- Chair controls: speech timer (configurable, typically 60–120 sec), yield options (to chair, to another delegate, to questions)
- After each speech, system auto-advances to next speaker
- Live display of current speaker, next speaker, and queued speakers

**FR-1.3.4 Motions (Stage 4)**
- Delegates can submit motions at any time when the floor is open
- Supported motion types:
  - Motion to Set Agenda (during opening)
  - Motion for Moderated Caucus: Chair inputs total time + speaking time per delegate; system creates dynamic speaker queue + timers
  - Motion for Unmoderated Caucus: Chair inputs total time; countdown timer displayed to all
  - Motion to Extend Caucus (links to active/concluded caucus, inherits topic)
  - Motion to Close Debate on Topic (move to voting)
  - Motion to Suspend Meeting (break)
  - Motion to Adjourn Meeting (end session)
- Chair approves/denies motions
- Approved motions requiring a vote trigger automatic voting (simple majority or two-thirds per ROP)
- AI interprets uploaded ROP to resolve custom motion requirements

**FR-1.3.5 Debate Flow Tracking (Stage 5)**
- Visual live interface showing:
  - Current stage (Roll Call, Agenda Setting, GSL, Moderated Caucus, Unmoderated Caucus, Voting)
  - Active speaker
  - Motions on the floor
  - Time remaining in each segment
- System tracks current state and makes only contextually correct motions available
- Debate cycles: GSL → Mod Caucus → Unmod Caucus → back to GSL → repeat until resolutions ready

**FR-1.3.6 Voting Procedures (Stage 6)**
- When debate closes, system transitions into voting procedure
- Delegates vote "Yes", "No", or "Abstain" on draft resolutions or amendments
- Roll call voting: individual recording per delegate
- Manual override for hand votes (direct tally input)
- System applies majority rules from ROP (simple majority, two-thirds)
- "Present and Voting" delegates cannot abstain in substantive votes
- Outcome displayed live
- Confetti celebration on resolution passage

**FR-1.3.7 Resolutions & Amendments (Stage 7)**
- Delegates submit draft resolutions (during unmoderated caucus)
- Chair approves formatting before floor presentation
- Delegates can propose amendments
- Resolution validation (rule-based algorithm, no AI — deterministic and free-tier accessible):
  - **Header Validation**:
    - Check committee name, topic, sponsors, and signatories are present
    - Ensure at least one sponsor and valid country names
    - Formatting: Committee bold single line, Topic italic single line, Sponsors/Signatories listed with commas, no extra blank lines
    - Errors in red: missing committee/topic, invalid/missing sponsor, duplicate or misspelled country
  - **Preambulatory Clauses Validation**:
    - Must start with recognized preambulatory phrase (Recognizing, Noting with concern, Alarmed by, Aware of, Guided by, Affirming, etc.)
    - Must end with comma, not period
    - Proper grammar and reference to UN principles if applicable
    - Formatting: each clause on new line, no extra blank lines, no indentation
    - Errors in red: missing/invalid preambulatory phrase, ends with period, irrelevant or malformed clause
  - **Operative Clauses Validation**:
    - Must start with recognized operative phrase (Calls upon, Requests, Encourages, Decides, Recommends, Condemns, Urges, Invites, etc.)
    - Numbered sequentially (1., 2., 3., ...)
    - Sub-clauses labeled (a), (b), (c); sub-sub-clauses labeled (i), (ii), (iii)
    - Single actionable idea per clause
    - Last clause ends with period, all others with semicolon
    - Indentation hierarchy: main clause no indent, sub-clause (a) 2 spaces, sub-sub-clause (i) 4 spaces
    - Each clause/sub-clause on new line, correct numbering/lettering enforced
    - Errors in red: missing/incorrect operative phrase, numbering/lettering errors, last clause missing period, multiple actions in one clause
  - **Spacing & Line Breaks**:
    - Header → 1 blank line → Preambulatory Clauses → 1 blank line → Operative Clauses
    - No extra blank lines between clauses
    - Normalize spacing and indentation
    - Errors in red: extra blank lines, improper indentation
  - **Country Names & Capitalization**:
    - Correct capitalization of all country names and UN terminology
    - Highlight misspelled or incorrectly capitalized words in red
  - **Output**: AI auto-formats the document structure (headers, numbering, indentation, spacing, punctuation) to a consistent submission-ready style while preserving original meaning. All errors highlighted inline in red. Does not alter content — only formatting.
- Live version displayed to committee once chair approves

### 1.4 Chair Tools

**FR-1.4.1 Chair Dashboard**
- Dual timers: individual speech time + total caucus duration
- Timer controls: play, pause, reset, quick-adjust
- Speaker queue management (add, reorder, remove, next)
- Motion approval/denial controls
- Voting control panel (initiate vote, select subject, view results)
- "No more speakers" detection with suggestion to proceed to voting

**FR-1.4.2 AI Advisor for Chair**
- Chair can query the AI based on uploaded ROP (e.g., "Is this motion in order now?")
- Context-aware: AI knows current debate stage, pending motions, and ROP rules

**FR-1.4.3 Chair Script Screen**
- Pre-written or AI-generated sample script lines
- Example: "The delegate of France, you have the floor for 1 minute."
- Contextual scripts based on current debate stage

### 1.5 AI Integration

**FR-1.5.1 AI Service**
- Powered by Amazon Bedrock (AWS-native)
- AI features are paid-only (part of monetization model)

**FR-1.5.2 ROP Learning**
- Upload PDF/DOCX of Rules of Procedure per conference
- AI processes and indexes the document
- AI interprets ROP to answer questions and validate motions

**FR-1.5.3 Delegate AI Assistant**
- Delegates can ask questions:
  - "What's the difference between a moderated and unmoderated caucus?"
  - "What percentage of votes are needed to pass this motion?"
  - "What motions are in order right now?"
- AI responds instantly based on ROP input and current debate context

**FR-1.5.4 Resolution Validation**
- Resolution validation is NOT AI-powered — it uses a prebuilt deterministic algorithm
- The algorithm has hardcoded knowledge of MUN resolution formatting rules (header structure, preambulatory phrases, operative phrases, numbering, punctuation, indentation, spacing)
- This keeps validation available on the free tier (no AI cost) and ensures consistent, predictable results
- See FR-1.3.7 for full validation rule specification

**FR-1.5.5 Translation Agent**
- AI-powered translation agent with full solution context for accurate translations
- Supports i18n content translation with English fallback for untranslated strings

### 1.6 Record Keeping & Export

**FR-1.6.1 Automated Debate Log**
- Chronological log of all session events: timer starts, speaker conclusions, motions, votes, resolutions
- Participation analytics:
  - Speaking time distribution (pie chart)
  - Procedural contributions (bar chart — motions and points raised)
  - Substantive contributions (stacked bar chart — resolution and amendment sponsorships)

**FR-1.6.2 Export**
- Export debate logs and resolutions as PDF
- Export available for conference archives

### 1.7 Observer/Press Features

**FR-1.7.1 Live View**
- Real-time view of debate progress (read-only debate flow)

**FR-1.7.2 Press Articles**
- Submit press articles/notes visible to chair

**FR-1.7.3 Breaking News**
- Send "breaking news" notifications to the committee (subject to chair approval)

### 1.8 Display & Customization

**FR-1.8.1 Theme Engine**
- Multiple color schemes (e.g., Default/Purple, Classic/Blue, Forest/Green, Ocean/Cyan)

**FR-1.8.2 Mirror/Projector Mode**
- Dedicated view that strips controls, showing only timer and speaker queue for audience display

**FR-1.8.3 White-Labeling (Premium)**
- Custom logos, colors, and domain for MUN organizations/schools (paid feature)

---

## 2. Non-Functional Requirements

### 2.1 Architecture & Hosting

**NFR-2.1.1 Architecture**
- Serverless: AWS Lambda + API Gateway + DynamoDB
- Frontend: Static SPA hosted on S3 + CloudFront CDN
- Real-time: WebSockets (API Gateway WebSocket API) with fallback to SSE/polling

**NFR-2.1.3 Database Abstraction**
- Data access must be implemented behind a repository/data access layer abstraction
- Business logic must never directly depend on DynamoDB-specific APIs
- DynamoDB is the initial database; architecture must support migration to RDS or another relational database without rewriting business logic
- All queries and data models should be designed with eventual relational migration in mind

**NFR-2.1.2 Scale**
- Initial target: up to 5 concurrent conferences, ~50 simultaneous users
- Architecture must be designed to scale beyond initial target (serverless inherently scales)

### 2.2 Real-Time Communication

**NFR-2.2.1 Latency**
- Timer sync, speaker changes, voting updates, and motion notifications must be delivered to all participants within 500ms under normal conditions

**NFR-2.2.2 Connection Resilience**
- WebSocket primary with automatic fallback to SSE, then polling
- Reconnection logic with state sync on reconnect

### 2.3 Data Persistence

**NFR-2.3.1 Storage**
- All data stored server-side in DynamoDB
- No dependency on localStorage (cloud-first)
- Accessible from any device via authenticated session

### 2.4 Security

**NFR-2.4.1 Security Baseline**
- All SECURITY rules (SECURITY-01 through SECURITY-15) enforced as blocking constraints
- See security extension baseline for full details

**NFR-2.4.2 Authentication Security**
- OAuth 2.0 / OpenID Connect for Google social login
- Secure session management (httpOnly, secure, sameSite cookies)
- PIN codes for session join must be time-limited and single-use or scoped

### 2.5 Monetization

**NFR-2.5.1 Monetization Model**
- Free tier: ads displayed, core debate features available, no AI features
- Paid tier: ad-free experience, AI features unlocked (ROP interpretation, delegate assistant, chair AI advisor, resolution validation AI)
- Premium features: white-labeling (custom logos, colors, domain)

### 2.6 Internationalization

**NFR-2.6.1 i18n Framework**
- Full i18n framework from day one
- English as default and fallback language
- Untranslated strings fall back to English
- AI-powered translation agent with solution context for accurate translations
- Easy to add new languages without code changes

### 2.7 Mobile & Responsiveness

**NFR-2.7.1 Responsive Design**
- Desktop-first design with mobile-friendly responsive layout
- All core features usable on tablet and phone
- Touch-friendly controls for timers and voting

### 2.8 Performance

**NFR-2.8.1 Page Load**
- Initial page load under 3 seconds on broadband
- Time-to-interactive under 5 seconds

**NFR-2.8.2 API Response**
- API responses under 200ms for standard operations (p95)
- AI-powered features may have longer response times (up to 10s for complex ROP queries)

### 2.9 Availability

**NFR-2.9.1 Uptime**
- 99.9% availability target (serverless architecture supports this)
- Graceful degradation if AI service is unavailable (core debate features continue working)

---

## 3. Technical Decisions Summary

| Decision | Choice | Rationale |
|---|---|---|
| Architecture | Serverless (Lambda + API Gateway + DynamoDB) | Lowest ops overhead, pay-per-use, scales with demand |
| Frontend Hosting | S3 + CloudFront | Global CDN, low latency, cost-effective |
| Real-Time | WebSockets + SSE/polling fallback | Best latency for live debate, resilient |
| Auth | Google OAuth + email/password + PIN join | Flexible: accounts for history, PIN for quick join |
| AI Provider | Amazon Bedrock | AWS-native, integrated ecosystem |
| Database | DynamoDB (initial) with abstraction layer | Serverless, pay-per-use; repository pattern enables future migration to RDS |
| ROP Input | PDF/DOCX upload | Simplest for chairs, AI processes document |
| Monetization | Ads (free) + paid ad-free + paid AI | Revenue from ads and premium AI features |
| i18n | Full framework, English default | Future-proof, AI translation agent |
| Export | PDF | Sufficient for conference archives |
| Mobile | Desktop-first, mobile-friendly | Chairs primarily use desktop; delegates may use mobile |
| Security | Full SECURITY baseline enforced | Production-grade application |
