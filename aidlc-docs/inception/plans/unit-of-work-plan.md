# Unit of Work Plan — MUN-key.com Platform

## Decomposition Execution Checklist

- [x] Step 1: Define units of work with responsibilities and included services
- [x] Step 2: Define unit dependencies and integration points
- [x] Step 3: Map user stories to units
- [x] Step 4: Document code organization strategy (greenfield)
- [x] Step 5: Validate unit boundaries and completeness

---

## Clarifying Questions

Please answer each question by filling in the letter choice after the [Answer]: tag.

### Unit Granularity

## Question 1
The application design identified 14 backend services. How should these be grouped into development units?

A) Fine-grained — each service is its own unit (14 units). Maximum independence, but more overhead per unit in the CONSTRUCTION phase.
B) Domain-grouped — group related services into ~5-6 units by business domain (e.g., "Debate Core" = DebateService + RollCall + Speaker + Motion + Voting; "Content" = Resolution + Export; "Platform" = Auth + Conference + Monetization + I18n; "Real-Time" = WebSocket + Notification; "AI" = AIService). Balanced approach.
C) Coarse — 3 large units: Frontend, Backend (all services), Infrastructure. Fastest through CONSTRUCTION but less granular design.
D) Other (please describe after [Answer]: tag below)

[Answer]: C or even less if possible

### Frontend as Separate Unit

## Question 2
Should the React frontend be its own unit of work, or bundled with the backend?

A) Separate unit — frontend gets its own Functional Design, NFR, and Code Generation cycle
B) Bundled with backend units — frontend components are designed/coded alongside their corresponding backend services
C) Other (please describe after [Answer]: tag below)

[Answer]: B, for fast development

### Infrastructure as Separate Unit

## Question 3
Should AWS infrastructure (CDK/CloudFormation, IAM, API Gateway config, DynamoDB tables, Cognito, S3/CloudFront) be its own unit?

A) Yes — dedicated Infrastructure unit with its own design and code generation (IaC)
B) No — infrastructure is defined inline within each service unit
C) Hybrid — shared infrastructure (VPC, Cognito, DynamoDB tables, S3) as its own unit, service-specific infra (Lambda functions, API routes) within each service unit
D) Other (please describe after [Answer]: tag below)

[Answer]: C

