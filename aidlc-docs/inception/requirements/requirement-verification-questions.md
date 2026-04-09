# Requirements Verification Questions - MUN-key.com Platform

Please answer each question by filling in the letter choice after the [Answer]: tag.
If none of the options match your needs, choose the last option (Other) and describe your preference.
Let me know when you're done.

---

## Architecture & Hosting

## Question 1
What is the target architecture for the AWS deployment?

A) Serverless (Lambda + API Gateway + DynamoDB) — lowest ops overhead, pay-per-use
B) Containerized (ECS/Fargate + RDS) — more control, predictable performance
C) Traditional server (EC2 + RDS) — full control, higher ops burden
D) Serverless backend + static frontend on CDN (Lambda + CloudFront + S3 + DynamoDB)
E) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 2
What is the expected scale at launch and within the first year?

A) Small — up to 5 concurrent conferences, ~50 simultaneous users
B) Medium — up to 20 concurrent conferences, ~500 simultaneous users
C) Large — up to 100 concurrent conferences, ~5,000 simultaneous users
D) Enterprise — 100+ concurrent conferences, 10,000+ simultaneous users
E) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Real-Time Communication

## Question 3
How should real-time updates be delivered to all participants (timer sync, speaker changes, voting, motions)?

A) WebSockets (persistent connection, lowest latency, best for live debate)
B) Server-Sent Events (SSE) — simpler, one-way server-to-client
C) Polling (simplest, but higher latency and server load)
D) WebSockets with fallback to SSE/polling for unreliable connections
E) Other (please describe after [Answer]: tag below)

[Answer]: D

---

## Authentication & User Management

## Question 4
How should users authenticate?

A) Email/password registration with email verification
B) Social login only (Google, Microsoft, etc.)
C) Email/password + social login options
D) PIN-based join (like the current system) with optional account creation
E) Other (please describe after [Answer]: tag below)

[Answer]: E: There are two options: people can sign in (and see preivous MUN sessions), and the pin for people to join a session. For sign-in, social login through google (user password also as second option).

## Question 5
Should there be an admin role above Chair (e.g., conference organizer who creates conferences, assigns chairs, manages multiple committees)?

A) Yes — Admin/Organizer role that manages the overall conference with multiple committees
B) No — Chair is the highest role, each committee is independent
C) Yes — but keep it simple, just a "Conference Creator" who sets up and invites chairs
D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## AI Integration

## Question 6
What AI service should power the ROP interpretation and delegate assistance?

A) Amazon Bedrock (AWS-native, keeps everything in AWS ecosystem)
B) OpenAI API (GPT-4o/GPT-4)
C) Anthropic Claude API (directly)
D) Flexible — allow configuration of multiple AI providers
E) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 7
How should the AI learn custom Rules of Procedure (ROP)?

A) Upload PDF/DOCX of ROP, AI processes and indexes it per conference
B) Structured form where chairs input ROP rules manually
C) Both — upload document + ability to override/add specific rules via form
D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Data Persistence & Multi-Device

## Question 8
The current system uses localStorage. For the rebuild, what is the data persistence strategy?

A) Cloud database only — all data server-side, accessible from any device
B) Cloud database with offline-capable local cache (works offline, syncs when connected)
C) Cloud database primary, with export/import for backup
D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Monetization

## Question 9
What monetization model do you prefer?

A) Freemium — free tier (limited conferences/delegates) + paid plans for larger events
B) Subscription tiers — monthly/annual plans (Individual Chair, School/Club, Conference Organizer)
C) Ads on free tier + ad-free paid tier
D) Pay-per-conference model (one-time fee per conference created)
E) Combination: Freemium with subscription tiers (free basic + paid Pro/Enterprise)
F) Other (please describe after [Answer]: tag below)

[Answer]: C and to use AI you have to pay.

## Question 10
Should the platform support white-labeling or custom branding for MUN organizations/schools?

A) Yes — as a premium feature (custom logos, colors, domain)
B) No — single brand (MUN-key.com) for all users
C) Limited — allow custom conference names/logos but not full white-label
D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Resolution Editor & Validation

## Question 11
For the resolution validation AI (Part 3 of your requirements), should errors be auto-corrected or only highlighted?

A) Highlight errors only — delegates must fix them manually (educational approach)
B) Auto-correct with the ability to undo (convenience approach)
C) Highlight errors + offer "Fix All" button that auto-corrects (hybrid)
D) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Conference Management

## Question 12
Should the platform support multi-committee conferences (e.g., GA, Security Council, ECOSOC running simultaneously under one conference)?

A) Yes — full multi-committee support with cross-committee visibility
B) Yes — multi-committee but each committee is independent (no cross-visibility)
C) No — each committee is a standalone session
D) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 13
How should delegates join a committee session?

A) Invite link (unique URL per committee)
B) PIN/code system (like current implementation)
C) Both — invite link + PIN code
D) QR code + invite link + PIN code
E) Other (please describe after [Answer]: tag below)

[Answer]: D

---

## Debate Log & Export

## Question 14
What export formats should be supported for debate logs and resolutions?

A) PDF only
B) PDF + Word (DOCX)
C) PDF + Word + CSV (for data analysis)
D) PDF + Word + CSV + JSON (for API integration)
E) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Observer/Press Role

## Question 15
What capabilities should the Observer/Press role have beyond viewing?

A) View only — no interaction at all
B) View + ability to submit press articles/notes (visible to chair)
C) View + press articles + ability to send "breaking news" notifications to committee
D) Other (please describe after [Answer]: tag below)

[Answer]: C

---

## Mobile & Accessibility

## Question 16
What is the priority for mobile experience?

A) Mobile-first responsive web app (works great on phones and tablets)
B) Desktop-first with basic mobile responsiveness
C) Progressive Web App (PWA) — installable on mobile, works offline
D) Native mobile apps (iOS/Android) in addition to web
E) Other (please describe after [Answer]: tag below)

[Answer]: B but should be mobile friendly

---

## Security Extensions

## Question 17
Should security extension rules be enforced for this project?

A) Yes — enforce all SECURITY rules as blocking constraints (recommended for production-grade applications)
B) No — skip all SECURITY rules (suitable for PoCs, prototypes, and experimental projects)
C) Other (please describe after [Answer]: tag below)

[Answer]: A

---

## Localization

## Question 18
Should the platform support multiple languages?

A) English only for initial launch
B) English + Arabic (common for MUN conferences in Middle East)
C) English + Arabic + French + Spanish (UN official languages)
D) Full i18n framework — English first, easy to add languages later
E) Other (please describe after [Answer]: tag below)

[Answer]: D, if a text is not translated in a language fall back is English. Let's also create a translation agent that has the context of the solution for good translation.
