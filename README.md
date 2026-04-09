# MUN-Key

Model United Nations conference management platform.

## Project Structure

```
munkey/                  # Application monorepo (npm workspaces)
├── packages/
│   ├── frontend/        # React + Vite + MUI (SPA)
│   ├── backend/         # AWS Lambda handlers (TypeScript)
│   └── shared/          # Shared types and utilities
infrastructure/          # AWS CDK (TypeScript)
aidlc-docs/              # Design and planning documentation
```

## Tech Stack

- **Frontend**: React 18, Material UI 5, XState, Vite, Playwright (e2e)
- **Backend**: AWS Lambda, DynamoDB, Cognito, S3, API Gateway (WebSocket), Middy
- **Infrastructure**: AWS CDK (TypeScript)
- **Language**: TypeScript throughout

## Prerequisites

- Node.js >= 20
- AWS CLI configured (for deployment)
- AWS CDK CLI (`npm i -g aws-cdk`)

## Getting Started

```bash
# Install dependencies
cd munkey
npm install

# Build shared package first
npm run build:shared

# Start frontend dev server
npm run dev:frontend

# Start backend locally (requires local DynamoDB)
npm run dev:db-setup
npm run dev:backend
```

## Infrastructure

```bash
cd infrastructure
npm install
npx cdk deploy
```

## License

Private
