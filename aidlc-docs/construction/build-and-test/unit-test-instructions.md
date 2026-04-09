# Unit Test Execution — MUN-key Application

## Testing Framework
- Backend: Vitest (recommended) or Jest with ts-jest
- Frontend: Vitest + React Testing Library + jsdom
- Shared: Vitest

## Setup

### 1. Install Test Dependencies
Add to each package's `devDependencies`:

**@munkey/shared** (`packages/shared/package.json`):
```json
{
    "devDependencies": {
        "vitest": "^1.6.0"
    },
    "scripts": {
        "test": "vitest --run"
    }
}
```

**@munkey/backend** (`packages/backend/package.json`):
```json
{
    "devDependencies": {
        "vitest": "^1.6.0",
        "@aws-sdk/client-dynamodb-mock": "^0.1.0"
    },
    "scripts": {
        "test": "vitest --run"
    }
}
```

**@munkey/frontend** (`packages/frontend/package.json`):
```json
{
    "devDependencies": {
        "vitest": "^1.6.0",
        "@testing-library/react": "^15.0.0",
        "@testing-library/jest-dom": "^6.4.0",
        "@testing-library/user-event": "^14.5.0",
        "jsdom": "^24.0.0"
    },
    "scripts": {
        "test": "vitest --run"
    }
}
```

### 2. Run All Unit Tests
```bash
cd munkey
npm run test --workspaces --if-present
```

## Test Categories

### Shared Package Tests
| Test File | What It Tests | Priority |
|---|---|---|
| `validators/resolution-validator.test.ts` | Resolution validation algorithm (BR-6) | High |
| `validators/resolution-formatter.test.ts` | Auto-formatter (spacing, numbering, punctuation) | High |
| `utils/quorum.test.ts` | Quorum calculation (BR-2) | High |
| `utils/majority.test.ts` | Majority calculation (BR-3.1) | High |
| `utils/motion-rules.test.ts` | Available motions per stage (BR-4.1) | High |

### Backend Service Tests
| Test File | What It Tests | Priority |
|---|---|---|
| `services/debate-service.test.ts` | State transitions, guard validation | High |
| `services/voting-service.test.ts` | Vote recording, result calculation, idempotency | High |
| `services/rollcall-service.test.ts` | Attendance tracking, quorum check | High |
| `services/resolution-service.test.ts` | CRUD, status transitions, validation | Medium |
| `services/motion-service.test.ts` | Motion submission, approval, stage rules | Medium |
| `services/speaker-service.test.ts` | Queue management, yield, advance | Medium |
| `services/conference-service.test.ts` | Conference/committee CRUD | Medium |
| `services/ai-service.test.ts` | Bedrock integration (mocked) | Low |
| `services/export-service.test.ts` | PDF generation + S3 upload (mocked) | Low |

### Backend Middleware Tests
| Test File | What It Tests | Priority |
|---|---|---|
| `middleware/auth-middleware.test.ts` | JWT validation, role extraction | High |
| `middleware/role-guard.test.ts` | Role-based access control | High |
| `middleware/tier-gate.test.ts` | Tier-based feature gating | Medium |
| `middleware/error-handler.test.ts` | Error formatting, PII masking | Medium |
| `middleware/input-validator.test.ts` | Zod schema validation | Medium |

### Frontend Component Tests
| Test File | What It Tests | Priority |
|---|---|---|
| `components/debate/TimerSystem.test.tsx` | Timer display, hybrid sync | High |
| `components/debate/VotingModule.test.tsx` | Vote casting, result display, confetti | High |
| `components/debate/SpeakerQueue.test.tsx` | Queue rendering, chair controls | Medium |
| `components/debate/MotionsPanel.test.tsx` | Motion submission, approval UI | Medium |
| `components/resolution/ResolutionEditor.test.tsx` | Inline validation, save | Medium |
| `components/auth/RouteGuard.test.tsx` | Auth redirect, loading state | Medium |
| `components/common/StageIndicator.test.tsx` | Stage label + color | Low |
| `machines/debateMachine.test.ts` | XState transitions, guards | High |

### Frontend Context Tests
| Test File | What It Tests | Priority |
|---|---|---|
| `contexts/AuthContext.test.tsx` | Login, logout, token management | High |
| `contexts/DebateContext.test.tsx` | State sync, dispatch | Medium |
| `contexts/RealTimeContext.test.tsx` | WebSocket connect/reconnect | Medium |

## Expected Results
- All tests pass with 0 failures
- Target coverage: >= 80% for shared package, >= 70% for backend services, >= 60% for frontend components
- Test reports: `coverage/` directory in each package

## Mocking Strategy
- DynamoDB: mock `docClient.send()` calls with expected responses
- Cognito: mock JWT validation to return test user claims
- Bedrock: mock `RetrieveAndGenerateCommand` with canned responses
- S3: mock `PutObjectCommand` and `getSignedUrl`
- WebSocket: mock `PostToConnectionCommand`
- API calls (frontend): mock `apiClient` methods
