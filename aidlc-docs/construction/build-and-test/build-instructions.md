# Build Instructions — MUN-key Application

## Prerequisites
- Node.js >= 20.0.0
- npm >= 10.0.0
- AWS CDK CLI >= 2.x (for infrastructure deployment)
- AWS CLI configured with appropriate credentials
- esbuild (installed as dev dependency)

## Environment Variables

### Backend Lambda (set in CDK stack or .env for local dev)
```
COGNITO_USER_POOL_ID=<from infrastructure stack output>
COGNITO_CLIENT_ID=<from infrastructure stack output>
DYNAMODB_TABLE_NAME=<from infrastructure stack output>
WEBSOCKET_TABLE_NAME=<from infrastructure stack output>
ROP_BUCKET_NAME=<from infrastructure stack output>
EXPORTS_BUCKET_NAME=<from infrastructure stack output>
WEBSOCKET_API_ENDPOINT=<from infrastructure stack output>
BEDROCK_KNOWLEDGE_BASE_ID=<from infrastructure stack output>
CLOUDFRONT_DOMAIN=<from infrastructure stack output>
ENVIRONMENT=dev
```

### Frontend (create `munkey/packages/frontend/.env`)
```
VITE_COGNITO_USER_POOL_ID=<from infrastructure stack output>
VITE_COGNITO_CLIENT_ID=<from infrastructure stack output>
VITE_COGNITO_DOMAIN=<your Cognito domain>
VITE_REST_API_ENDPOINT=<from infrastructure stack output>
VITE_WEBSOCKET_API_ENDPOINT=<from infrastructure stack output>
VITE_CLOUDFRONT_DOMAIN=<from infrastructure stack output>
VITE_ENVIRONMENT=dev
```

### Local Development (create `munkey/packages/frontend/.env.local`)
```
VITE_REST_API_ENDPOINT=http://localhost:3001
VITE_WEBSOCKET_API_ENDPOINT=ws://localhost:3002
VITE_AUTH_MODE=local
```

## Build Steps

### 1. Install Dependencies
```bash
cd munkey
npm install
```
This installs all workspace dependencies across shared, backend, and frontend packages.

### 2. Build Shared Package (must build first — other packages depend on it)
```bash
npm run build:shared
```

### 3. Build Backend
```bash
npm run build:backend
```
This runs `tsc --noEmit` for type checking. For Lambda deployment, use esbuild to bundle each handler:
```bash
# Example per-handler bundle (automated in CDK stack):
npx esbuild src/handlers/auth/login.ts --bundle --platform=node --target=node20 --outfile=dist/handlers/auth/login/index.js --external:@aws-sdk/*
```

### 4. Build Frontend
```bash
npm run build:frontend
```
This runs `tsc && vite build`, producing optimized output in `packages/frontend/dist/`.

### 5. Build All (shortcut)
```bash
npm run build
```
Runs shared → backend → frontend in sequence.

### 6. Build Infrastructure (Application CDK Stack)
```bash
cd munkey/infrastructure
npm install
npx cdk synth
```

## Verify Build Success

- Shared: `tsc` completes with 0 errors
- Backend: `tsc --noEmit` completes with 0 errors
- Frontend: `vite build` produces `dist/` with `index.html` and JS/CSS bundles
- CDK: `cdk synth` produces CloudFormation template without errors

## Build Artifacts
| Package | Artifact | Location |
|---|---|---|
| @munkey/shared | TypeScript declarations | `packages/shared/dist/` |
| @munkey/backend | esbuild bundles (per handler) | `packages/backend/dist/handlers/` |
| @munkey/frontend | Vite production build | `packages/frontend/dist/` |
| Infrastructure | CloudFormation template | `munkey/infrastructure/cdk.out/` |

## Troubleshooting

### "Cannot find module '@munkey/shared'"
Build the shared package first: `npm run build:shared`

### TypeScript errors in backend handlers ("implicit any")
The handler factory uses `Handler<APIGatewayProxyEvent, APIGatewayProxyResult>` from aws-lambda types. If TypeScript cannot infer the event type through Middy's wrapping, add explicit type annotation:
```typescript
export const handler = createHandler(async (event: APIGatewayProxyEvent) => { ... });
```

### Frontend build fails with path alias errors
Ensure `vite.config.ts` has the `@` alias configured and `tsconfig.json` has matching `paths`.

### CDK synth fails
Ensure the infrastructure stack outputs are available. For first deployment, deploy the infrastructure stack first:
```bash
cd infrastructure
npx cdk deploy MunkeyInfraStack
```
