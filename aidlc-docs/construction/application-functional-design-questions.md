# Application Functional Design — Clarification Questions

Please answer the following questions to help finalize the functional design for the Application unit.

## Question 1
How should the resolution validation algorithm handle preambulatory/operative phrase recognition? The requirements list example phrases but don't specify the complete set.

A) Hardcode a fixed list of ~30 standard MUN preambulatory phrases and ~30 operative phrases (covers 95% of cases)
B) Hardcode a comprehensive list of ~50+ phrases per category (covers edge cases and less common phrases)
C) Allow chairs to add custom phrases per conference (in addition to a base list)
D) Other (please describe after [Answer]: tag below)

[Answer]: C but it should check the location and its indentation

## Question 2
For the XState debate state machine, how should "previous state" work when resuming from Suspended?

A) Store the exact state (including sub-state like which speaker was active) and restore fully
B) Store only the top-level state (e.g., GSL, ModeratedCaucus) and reset sub-state (speaker queue position, timer)
C) Store top-level state and timer remaining, but reset speaker queue position to the beginning
D) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 3
For the timer system, how should timer synchronization work across participants?

A) Server-authoritative: server tracks timer state, broadcasts ticks every second via WebSocket
B) Client-authoritative: chair's client is the source of truth, broadcasts state changes (start/pause/reset) only — other clients calculate locally
C) Hybrid: server stores start time + duration, clients calculate remaining time locally, server broadcasts state changes (start/pause/reset/adjust)
D) Other (please describe after [Answer]: tag below)

[Answer]: C

## Question 4
How should the PIN code system work for committee joining?

A) 6-digit numeric PIN, valid for 24 hours, single-use per delegate (new PIN needed if they leave and rejoin)
B) 6-digit numeric PIN, valid for the entire conference duration, reusable (same PIN works for the whole event)
C) 4-digit numeric PIN, valid per session day, reusable within that day
D) Alphanumeric code (e.g., "MUN-A3X9"), valid for conference duration, reusable
E) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 5
For the monetization tier check, where should the access control gate be enforced?

A) Backend only — Lambda checks tier before processing AI requests (frontend shows upgrade prompt optimistically)
B) Both frontend and backend — frontend checks cached tier to show/hide UI, backend enforces as authoritative gate
C) Frontend only — tier stored in JWT claims, frontend gates access (simpler but less secure)
D) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 6
How should the WebSocket fallback mechanism work?

A) Try WebSocket first, if connection fails after 3 retries (5s intervals), fall back to SSE, then polling (30s intervals)
B) Try WebSocket first, if connection fails after 5 retries (exponential backoff), fall back to polling only (no SSE)
C) Always use WebSocket, no fallback — if WebSocket fails, show "connection lost" banner and retry indefinitely
D) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 7
For the debate log event recording, what level of detail should be captured?

A) High-level events only: stage transitions, speaker starts/ends, motion outcomes, vote results (compact log)
B) Detailed events: everything in A plus timer adjustments, queue reorders, individual vote casts, connection events
C) Comprehensive: everything in B plus chat messages, AI queries, resolution edit history, attendance changes
D) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 8
How should the country database work for delegate assignment?

A) Static JSON file bundled with the frontend containing all 193 UN member states + 2 observers, with common aliases
B) DynamoDB-backed country list that admins can customize per conference (add fictional countries, custom delegations)
C) Static base list (UN members) + per-conference custom entries (admins can add fictional countries like "Wakanda" for training MUNs)
D) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 9
For the resolution auto-formatter, how aggressive should formatting corrections be?

A) Conservative: only fix spacing, indentation, and numbering — never change clause text or punctuation within clauses
B) Moderate: fix spacing, indentation, numbering, AND fix clause-ending punctuation (commas for preambulatory, semicolons/period for operative)
C) Aggressive: everything in B plus capitalize country names, fix common MUN terminology, normalize phrase casing
D) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 10
How should the "Guided Mode" for first-time chairs work?

A) Inline tooltips/popovers that appear at each stage transition with step-by-step instructions (dismissible, remembers dismissed state)
B) Side panel "wizard" that shows current step, next actions, and suggested script lines — always visible but collapsible
C) Full-screen overlay tutorial on first use, then inline hints on subsequent uses (progressive disclosure)
D) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 11
For the PDF export, what library/approach should be used for server-side PDF generation?

A) Puppeteer/Chromium (render HTML template to PDF in Lambda — high fidelity but heavier)
B) PDFKit (programmatic PDF generation — lighter, faster, but more manual layout work)
C) @react-pdf/renderer (React components to PDF — consistent with frontend tech stack)
D) Other (please describe after [Answer]: tag below)

[Answer]: C

## Question 12
How should the ad placement work on the free tier?

A) Banner ad at the top of the page (persistent, non-intrusive)
B) Banner ad at the bottom of the page (persistent, non-intrusive)
C) Small sidebar ad on desktop, bottom banner on mobile
D) Interstitial ad between major actions (e.g., after joining a committee, after a vote completes)
E) Other (please describe after [Answer]: tag below)

[Answer]: B
