# Integration Test Instructions — MUN-key Application

## Purpose
Test interactions between packages (shared ↔ backend, shared ↔ frontend) and between backend layers (handler → service → repository) to ensure they work together correctly.

## Test Environment Setup

### Option A: Local DynamoDB (Recommended for Development)
```bash
# Start DynamoDB Local
docker run -d -p 8000:8000 amazon/dynamodb-local

# Set environment
export DYNAMODB_ENDPOINT=http://localhost:8000
export DYNAMODB_TABLE_NAME=MunkeyTable-test
export WEBSOCKET_TABLE_NAME=WebSocketConnections-test

# Create test tables (script in packages/backend/scripts/create-test-tables.ts)
npx ts-node packages/backend/scripts/create-test-tables.ts
```

### Option B: AWS Test Environment
```bash
# Deploy infrastructure stack to a test environment
cd infrastructure
npx cdk deploy MunkeyInfraStack -c env=test

# Use stack outputs as environment variables
export DYNAMODB_TABLE_NAME=$(aws cloudformation describe-stacks --stack-name MunkeyInfraStack-test --query 'Stacks[0].Outputs[?OutputKey==`DynamoDBTableName`].OutputValue' --output text)
# ... repeat for other outputs
```

## Integration Test Scenarios

### Scenario 1: Full Debate Flow (Handler → Service → Repository)
- **Description**: Test the complete debate lifecycle through the backend stack
- **Setup**: Create test conference, committee, and delegates in DynamoDB
- **Test Steps**:
  1. POST `/api/auth/join` with test PIN → verify delegate created
  2. PUT `/api/committees/:id/rollcall` → verify attendance updated
  3. POST `/api/committees/:id/transition` (COMPLETE_ROLL_CALL) → verify state change
  4. POST `/api/committees/:id/motions` → verify motion created
  5. PUT `/api/committees/:id/motions/:id/approve` → verify state transition
  6. POST `/api/committees/:id/votes` → verify vote created
  7. POST `/api/committees/:id/votes/:id/cast` → verify vote recorded
  8. POST `/api/committees/:id/votes/:id/close` → verify result calculated
- **Expected Results**: Each step returns correct HTTP status and state transitions are persisted
- **Cleanup**: Delete test data from DynamoDB

### Scenario 2: Resolution Validation (Shared ↔ Backend)
- **Description**: Verify shared validation logic produces identical results when called from backend
- **Setup**: Create test resolution with known validation errors
- **Test Steps**:
  1. Call `validateResolution()` directly from @munkey/shared
  2. POST `/api/resolutions/:id/validate` through backend handler
  3. Compare results — must be identical
- **Expected Results**: Same errors and warnings from both paths

### Scenario 3: Quorum + Voting Integration
- **Description**: Test quorum calculation affects voting eligibility
- **Setup**: Create committee with 10 delegates, mark 6 as present
- **Test Steps**:
  1. GET `/api/committees/:id/rollcall` → verify 6 present
  2. POST `/api/committees/:id/transition` (COMPLETE_ROLL_CALL) → verify quorum met
  3. POST `/api/committees/:id/votes` → initiate vote
  4. Cast votes from present delegates only → verify accepted
  5. Attempt vote from non-present delegate → verify rejected
  6. POST `/api/committees/:id/votes/:id/close` → verify majority calculation
- **Expected Results**: Quorum threshold correct, only eligible delegates can vote, majority calculated per rule

### Scenario 4: Middleware Stack Integration
- **Description**: Test the full Middy middleware chain (auth → validation → handler → error → CORS)
- **Test Steps**:
  1. Request without auth token → 401
  2. Request with invalid token → 401
  3. Request with valid token but wrong role → 403
  4. Request with valid token and correct role → 200
  5. Request with invalid body → 400 with field errors
  6. Verify CORS headers present on all responses
- **Expected Results**: Each middleware layer enforces its contract

### Scenario 5: WebSocket Broadcast Integration
- **Description**: Test that state changes trigger WebSocket broadcasts
- **Setup**: Create test connections in WebSocket connections table
- **Test Steps**:
  1. Register test connections for a committee
  2. Trigger a state transition
  3. Verify `PostToConnectionCommand` called for each connection
  4. Simulate stale connection (410 response) → verify connection deleted
- **Expected Results**: All active connections receive broadcast, stale connections cleaned up

### Scenario 6: Tier-Gated Feature Access
- **Description**: Test that paid features are properly gated
- **Test Steps**:
  1. POST `/api/committees/:id/ai/query` with free tier token → 403
  2. POST `/api/committees/:id/ai/query` with paid tier token → 200
  3. POST `/api/committees/:id/ai/script` with free tier + chair role → 403
  4. POST `/api/committees/:id/ai/script` with paid tier + chair role → 200
- **Expected Results**: Tier gate enforced server-side regardless of frontend checks

## Run Integration Tests
```bash
cd munkey
npm run test:integration --workspace=@munkey/backend
```

## Cleanup
```bash
# Stop DynamoDB Local
docker stop $(docker ps -q --filter ancestor=amazon/dynamodb-local)

# Or delete test environment
cd infrastructure
npx cdk destroy MunkeyInfraStack-test
```
