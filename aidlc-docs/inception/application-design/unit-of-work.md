# Units of Work — MUN-key.com Platform

## Decomposition Strategy
- **Approach**: Coarse (2 units) for fastest CONSTRUCTION phase throughput
- **Frontend**: Bundled with backend in a single Application unit
- **Infrastructure**: Shared AWS resources as a separate unit (built first)

---

## Unit 1: Infrastructure

**Type**: Infrastructure-as-Code (IaC)
**Build Order**: First (Application unit depends on this)

### Responsibilities
Define and provision all shared AWS resources that the Application unit consumes:

- **Amazon Cognito**: User pool, identity pool, Google OAuth provider, email/password provider, app client
- **DynamoDB**: All tables (single-table design or multi-table), GSIs, capacity settings
- **S3 Buckets**: Frontend hosting bucket, ROP document storage bucket, export output bucket
- **CloudFront**: Distribution for frontend SPA, origin access control for S3
- **API Gateway (REST)**: REST API definition, stages, authorizers (Cognito), CORS config
- **API Gateway (WebSocket)**: WebSocket API definition, routes ($connect, $disconnect, $default), stages
- **IAM Roles**: Lambda execution roles, API Gateway invocation roles, Bedrock access role, S3 access policies
- **Amazon Bedrock**: Model access configuration, knowledge base setup for ROP documents
- **CloudWatch**: Log groups, metric alarms, dashboard definitions
- **Shared networking**: If needed in future (currently serverless, no VPC required)

### Outputs (consumed by Application unit)
- Cognito User Pool ID, Client ID
- DynamoDB table name(s)
- S3 bucket names and ARNs
- API Gateway REST API ID and WebSocket API ID
- IAM role ARNs for Lambda functions
- CloudFront distribution domain
- Bedrock model/knowledge base IDs

### Technology
- AWS CDK (TypeScript) or AWS SAM
- CloudFormation outputs for cross-stack references

---

## Unit 2: Application

**Type**: Full-stack application (React frontend + Lambda backend)
**Build Order**: Second (depends on Infrastructure unit outputs)

### Responsibilities
All application code — frontend, backend services, and service-specific Lambda function definitions:

#### Frontend (React SPA)
- All 14 frontend components (AuthModule, ConferenceManager, DebateEngine/XState, TimerSystem, SpeakerQueue, MotionsPanel, VotingModule, ResolutionEditor, AIAssistant, ChairScriptScreen, ObserverPressView, DebateLog, DisplaySettings, RealTimeSync)
- MUI 5 theme engine and component library
- i18n framework and translation resources
- Resolution validation algorithm (deterministic, client-side)
- XState debate state machine definition

#### Backend (Lambda functions)
- All 14 backend services (AuthService, ConferenceService, DebateService, RollCallService, SpeakerService, MotionService, VotingService, ResolutionService, AIService, WebSocketService, ExportService, NotificationService, MonetizationService, I18nService)
- Repository layer (DynamoDB implementation with moderate abstraction)
- Shared utilities (validation, error handling, logging, auth middleware)
- Lambda function handlers (one per API route)

#### Service-Specific Infrastructure
- Lambda function definitions (code, runtime, memory, timeout, environment variables)
- API Gateway route-to-Lambda integrations
- Lambda permissions and resource policies

### Code Organization
```
munkey/
  frontend/                    # React SPA
    src/
      components/              # FC-1 through FC-14
      machines/                # XState debate state machine
      contexts/                # React Context providers (Auth, Debate, RealTime, i18n)
      hooks/                   # Custom hooks
      utils/                   # Resolution validator, helpers
      i18n/                    # Translation resources
      theme/                   # MUI 5 themes
      pages/                   # Route pages (Admin, Chair, Delegate, Observer, Join, etc.)
    public/
    package.json
  backend/
    src/
      handlers/                # Lambda function handlers (one per route)
      services/                # BC-1 through BC-14 service logic
      repositories/            # Repository interfaces + DynamoDB implementations
      middleware/               # Auth validation, error handling, logging
      utils/                   # Shared utilities
      types/                   # Shared type definitions
    package.json
  infrastructure/              # Service-specific IaC (Lambda defs, API routes)
    lib/
      lambda-stack.ts          # Lambda function definitions
      api-routes-stack.ts      # API Gateway route integrations
```

---

## Development Sequence

```
Unit 1: Infrastructure  -->  Unit 2: Application
(provision AWS resources)    (build frontend + backend + deploy)
```

Infrastructure must be deployed first so the Application unit can reference Cognito pools, DynamoDB tables, S3 buckets, API Gateway IDs, etc. via environment variables or CDK outputs.
