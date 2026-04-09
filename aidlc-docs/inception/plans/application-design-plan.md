# Application Design Plan — MUN-key.com Platform

## Design Execution Checklist

- [x] Step 1: Define high-level components and responsibilities
- [x] Step 2: Define component method signatures (high-level, business rules in Functional Design)
- [x] Step 3: Define service layer and orchestration patterns
- [x] Step 4: Define component dependencies and communication patterns
- [x] Step 5: Consolidate into unified application design document
- [x] Step 6: Validate design completeness and consistency

---

## Clarifying Questions

Please answer each question by filling in the letter choice after the [Answer]: tag.

### Frontend Framework

## Question 1
What frontend framework should be used for the SPA?

A) React with TypeScript (largest ecosystem, most hiring pool, pairs well with AWS Amplify)
B) Next.js with TypeScript (React-based with SSR/SSG, better SEO for landing pages)
C) Vue.js with TypeScript
D) Angular with TypeScript
E) Other (please describe after [Answer]: tag below)

[Answer]: E React with javascript (MU5 from memory)

### Backend API Style

## Question 2
What API style for the backend REST endpoints?

A) Express.js on Lambda (lightweight, flexible, well-known)
B) Fastify on Lambda (faster than Express, schema-based validation built-in)
C) AWS API Gateway with direct Lambda integration (no framework, each Lambda = one endpoint)
D) tRPC (end-to-end type safety between frontend and backend, TypeScript-native)
E) Other (please describe after [Answer]: tag below)

[Answer]: E, the cheapest but I feel C is a good option

### State Management (Frontend)

## Question 3
How should the frontend manage real-time debate state (timers, speakers, motions, votes)?

A) Redux/Redux Toolkit (predictable state, good devtools, well-established)
B) Zustand (lightweight, minimal boilerplate, good for real-time)
C) React Context + useReducer (no extra dependency, simpler but less scalable)
D) TanStack Query for server state + Zustand for local/real-time state (hybrid)
E) Other (please describe after [Answer]: tag below)

[Answer]: C let's keep react everywhere

### Repository Pattern Scope

## Question 4
For the database abstraction layer (repository pattern), how strict should the abstraction be?

A) Full abstraction — repository interfaces with DynamoDB and RDS implementations, switchable via config. Business logic never sees database-specific code.
B) Moderate abstraction — repository layer wraps DynamoDB calls, but DynamoDB-specific patterns (single-table design) are used. Migration to RDS would require rewriting the repository layer but not business logic.
C) Light abstraction — data access in service layer with helper functions. Faster to build, harder to migrate later.
D) Other (please describe after [Answer]: tag below)

[Answer]: B

### Debate State Machine

## Question 5
The debate flow is essentially a state machine (Roll Call → Agenda → GSL → Motions/Caucuses → Voting → Adjourn). How should this be implemented?

A) Explicit state machine library (e.g., XState) — formal states, transitions, guards, visualizable
B) Custom state machine — enum-based states with transition functions, no external dependency
C) Event-driven — publish state change events, components react independently
D) Other (please describe after [Answer]: tag below)

[Answer]: D, please suggest best approach

