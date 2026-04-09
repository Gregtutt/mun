# Story Generation Plan — MUN-key.com Platform

## Story Development Methodology

### Approach: Persona-Based with Epic Grouping
Stories will be organized by user persona (Admin, Chair, Delegate, Observer/Press), grouped into epics that map to the major feature areas. Each story follows INVEST criteria with acceptance criteria.

### Execution Checklist

- [x] Step 1: Define user personas (Admin/Organizer, Chair, Delegate, Observer/Press)
- [x] Step 2: Generate Epic — Conference & Committee Management (Admin-focused)
- [x] Step 3: Generate Epic — Roll Call & Attendance (Chair + Delegate)
- [x] Step 4: Generate Epic — Agenda Setting (Chair + Delegate)
- [x] Step 5: Generate Epic — General Speakers' List (Chair + Delegate)
- [x] Step 6: Generate Epic — Motions & Caucuses (Chair + Delegate)
- [x] Step 7: Generate Epic — Voting Procedures (Chair + Delegate)
- [x] Step 8: Generate Epic — Resolutions & Amendments (Chair + Delegate + Algorithm)
- [x] Step 9: Generate Epic — Chair Tools & AI Advisor (Chair)
- [x] Step 10: Generate Epic — Delegate AI Assistant (Delegate)
- [x] Step 11: Generate Epic — Observer/Press Features
- [x] Step 12: Generate Epic — Authentication & User Management
- [x] Step 13: Generate Epic — Display, Themes & Projector Mode
- [x] Step 14: Generate Epic — Monetization & White-Labeling
- [x] Step 15: Generate Epic — Internationalization (i18n)
- [x] Step 16: Generate Epic — Record Keeping & Export
- [x] Step 17: Map personas to stories, verify INVEST compliance, finalize

---

## Clarifying Questions

Please answer each question by filling in the letter choice after the [Answer]: tag.

### Persona Detail

## Question 1
For the Chair persona, should we distinguish between an experienced MUN chair and a first-time chair? This affects how much guidance/scripting the UI provides.

A) Single Chair persona — assume moderate experience, provide optional guidance
B) Two Chair sub-personas — Experienced Chair (minimal guidance) and Novice Chair (step-by-step guidance mode)
C) Single Chair persona with a toggleable "Guided Mode" for beginners
D) Other (please describe after [Answer]: tag below)

[Answer]: C

## Question 2
For the Delegate persona, should we distinguish between delegates who are new to MUN vs experienced delegates?

A) Single Delegate persona — the UI should be intuitive enough for everyone
B) Two sub-personas — but only for AI assistant behavior (new delegates get more proactive tips)
C) Single persona with an optional "MUN Tutorial" overlay on first use
D) Other (please describe after [Answer]: tag below)

[Answer]: C

### Story Granularity

## Question 3
What level of granularity do you want for the debate flow stories? The debate engine alone could produce 30+ stories.

A) High granularity — one story per distinct user action (e.g., "Chair starts speech timer", "Chair pauses timer", "Chair resets timer" as separate stories)
B) Medium granularity — one story per feature cluster (e.g., "Chair manages speech timers" covering start/pause/reset/adjust)
C) Coarse granularity — one story per debate stage (e.g., "Chair manages GSL debate" covering all GSL actions)
D) Other (please describe after [Answer]: tag below)

[Answer]: C

### Acceptance Criteria Format

## Question 4
What format do you prefer for acceptance criteria?

A) Given/When/Then (BDD-style) — structured, directly translatable to automated tests
B) Checklist format — simple bullet points of conditions that must be true
C) Given/When/Then for complex flows, checklist for simple features (hybrid)
D) Other (please describe after [Answer]: tag below)

[Answer]: A

### Priority & MVP Scope

## Question 5
Should stories be tagged with priority/MVP scope to distinguish what's needed for launch vs future iterations?

A) Yes — tag each story as MVP (must-have for launch) or Post-MVP (future iteration)
B) Yes — use MoSCoW (Must, Should, Could, Won't) for finer priority
C) No — all stories are in scope, we'll prioritize during development
D) Other (please describe after [Answer]: tag below)

[Answer]: C

### Edge Cases & Error Scenarios

## Question 6
How extensively should stories cover error and edge cases?

A) Include error scenarios as separate stories (e.g., "Delegate tries to vote after session adjourned")
B) Include error scenarios as acceptance criteria within the main story
C) Minimal — focus on happy paths, handle errors during implementation
D) Other (please describe after [Answer]: tag below)

[Answer]: B

