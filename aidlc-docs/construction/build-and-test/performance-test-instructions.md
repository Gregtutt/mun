# Performance Test Instructions — MUN-key Application

## Purpose
Validate the application meets performance NFRs under realistic load conditions.

## Performance Requirements (from NFR)
| Metric | Target | Source |
|---|---|---|
| Frontend initial load (LCP) | < 2.5s on broadband | APP-PERF-01 |
| Frontend bundle size | < 500KB gzipped | APP-PERF-01 |
| Lambda cold start | < 500ms | APP-PERF-02 |
| Lambda warm invocation | < 100ms | APP-PERF-02 |
| Standard CRUD p95 | < 200ms | APP-PERF-03 |
| Complex queries p95 | < 500ms | APP-PERF-03 |
| AI features p95 | < 10s | APP-PERF-03 |
| Timer sync drift | < 100ms | APP-PERF-04 |
| WebSocket broadcast latency | < 500ms | APP-PERF-04 |
| WebSocket reconnection | < 3s | APP-PERF-04 |

## Test Tools
- Frontend: Lighthouse CI, `vite-bundle-analyzer`
- Backend: Artillery (load testing), AWS X-Ray (tracing)
- WebSocket: custom k6 script or Artillery WebSocket plugin

## Frontend Performance Tests

### 1. Bundle Size Analysis
```bash
cd munkey/packages/frontend
npx vite build --mode production
npx vite-bundle-visualizer
```
Verify total gzipped size < 500KB. Check that lazy-loaded chunks (AI, resolution editor, analytics) are separate.

### 2. Lighthouse Audit
```bash
npx lighthouse http://localhost:3000 --output=json --output-path=./lighthouse-report.json
```
Targets:
- Performance score: >= 90
- LCP: < 2.5s
- TTI: < 5s
- CLS: < 0.1

### 3. Code Splitting Verification
Verify route-based code splitting produces separate chunks:
```bash
ls -la packages/frontend/dist/assets/*.js | wc -l
# Should show multiple chunk files (one per lazy route)
```

## Backend Performance Tests

### 1. Lambda Cold Start Measurement
Deploy to test environment and invoke each handler once after a period of inactivity:
```bash
# Measure cold start with X-Ray
aws lambda invoke --function-name MunkeyAuthLogin --payload '{}' /dev/null
# Check X-Ray trace for initialization duration
```

### 2. Load Test — Standard CRUD Operations
Create `artillery-crud.yml`:
```yaml
config:
  target: "https://<api-endpoint>"
  phases:
    - duration: 60
      arrivalRate: 10
      name: "Warm up"
    - duration: 120
      arrivalRate: 50
      name: "Sustained load"
  defaults:
    headers:
      Authorization: "Bearer <test-token>"

scenarios:
  - name: "Get committee state"
    flow:
      - get:
          url: "/api/committees/test-committee-id/state"
  - name: "Update roll call"
    flow:
      - put:
          url: "/api/committees/test-committee-id/rollcall"
          json:
            delegateId: "test-delegate"
            status: "present"
  - name: "Get speakers"
    flow:
      - get:
          url: "/api/committees/test-committee-id/speakers"
```

Run:
```bash
npx artillery run artillery-crud.yml --output report.json
npx artillery report report.json
```

Verify: p95 response time < 200ms for all CRUD operations.

### 3. Load Test — Concurrent Committee Simulation
Simulate 5 concurrent committees with 30 delegates each:
```yaml
config:
  target: "https://<api-endpoint>"
  phases:
    - duration: 300
      arrivalRate: 150
      name: "Full conference simulation"
```

### 4. WebSocket Broadcast Latency
Measure time from state change to message delivery:
1. Connect 50 WebSocket clients to a test committee
2. Trigger a state transition via REST API
3. Measure time until all clients receive the broadcast
4. Target: < 500ms for all clients

## Performance Optimization Checklist
If targets are not met:

1. **Lambda cold start > 500ms**: Reduce bundle size, lazy-load AWS SDK clients, consider provisioned concurrency
2. **CRUD p95 > 200ms**: Check DynamoDB query patterns (ensure partition key usage), enable DAX caching
3. **Frontend LCP > 2.5s**: Optimize critical rendering path, preload fonts, reduce main bundle
4. **WebSocket latency > 500ms**: Check connection fan-out, consider batching broadcasts
5. **Bundle > 500KB**: Audit imports, ensure tree-shaking, move heavy deps to lazy chunks
