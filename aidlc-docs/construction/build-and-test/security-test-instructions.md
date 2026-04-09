# Security Test Instructions — MUN-key Application

## Purpose
Validate compliance with SECURITY-01 through SECURITY-15 baseline rules at the application level.

## Test Tools
- `npm audit` — dependency vulnerability scanning (SECURITY-10)
- OWASP ZAP or Burp Suite — dynamic application security testing
- ESLint security plugins — static analysis
- Manual review — auth, CORS, error handling

## Security Test Categories

### 1. Dependency Vulnerability Scan (SECURITY-10)
```bash
cd munkey
npm audit
npm audit --workspace=@munkey/frontend
npm audit --workspace=@munkey/backend
```
- Fix all critical and high severity vulnerabilities
- Document any accepted medium/low risks
- Verify lock files are committed (`package-lock.json`)

### 2. Input Validation Tests (SECURITY-05)
| Test | Endpoint | Input | Expected |
|---|---|---|---|
| SQL-like injection | POST /api/auth/login | `{"email": "' OR 1=1 --"}` | 400 validation error |
| XSS in resolution | PUT /api/resolutions/:id | `{"content": {"topic": "<script>alert(1)</script>"}}` | Sanitized or rejected |
| Oversized payload | POST /api/committees/:id/motions | 200KB body | 413 or 400 |
| Invalid UUID | GET /api/conferences/not-a-uuid | — | 400 validation error |
| Missing required field | POST /api/auth/register | `{"email": "test@test.com"}` (no password) | 400 with field error |
| PIN brute force | POST /api/auth/join | 10 rapid requests with wrong PINs | Rate limited (429) |

### 3. Authentication Tests (SECURITY-08, SECURITY-12)
| Test | Expected |
|---|---|
| Request without Authorization header | 401 |
| Request with expired JWT | 401 |
| Request with tampered JWT signature | 401 |
| Request with JWT for wrong audience | 401 |
| Chair endpoint with delegate token | 403 |
| Admin endpoint with chair token | 403 |
| Cross-committee access (delegate in committee A accessing committee B) | 403 |
| Session cookie without Secure flag | Fail — must have Secure, HttpOnly, SameSite |

### 4. Authorization Tests (SECURITY-08)
| Test | Expected |
|---|---|
| Delegate accessing another delegate's vote | 403 (IDOR prevention) |
| Observer attempting to submit motion | 403 |
| Free tier user accessing AI endpoint | 403 |
| Chair of committee A managing committee B | 403 |
| Unauthenticated user accessing /api/conferences | 401 |

### 5. CORS Tests (SECURITY-06)
| Test | Expected |
|---|---|
| Request from allowed origin | CORS headers present |
| Request from disallowed origin | No CORS headers / blocked |
| Preflight OPTIONS request | Correct CORS headers |
| Wildcard origin on authenticated endpoint | Must NOT be `*` |

### 6. Error Handling Tests (SECURITY-09, SECURITY-15)
| Test | Expected |
|---|---|
| Trigger 500 error | Generic error message, no stack trace |
| Invalid JSON body | 400 with "Invalid request body" |
| DynamoDB throttle | Automatic retry, eventual success or 503 |
| Bedrock unavailable | 503 "AI service temporarily unavailable" |
| Unhandled exception in handler | Caught by error middleware, logged, generic 500 |

### 7. HTTP Security Headers (SECURITY-04)
Verify on frontend HTML responses:
```bash
curl -I https://<cloudfront-domain>/
```
| Header | Expected Value |
|---|---|
| Content-Security-Policy | `default-src 'self'; ...` |
| Strict-Transport-Security | `max-age=31536000; includeSubDomains` |
| X-Content-Type-Options | `nosniff` |
| X-Frame-Options | `DENY` |
| Referrer-Policy | `strict-origin-when-cross-origin` |

Note: These headers are configured on CloudFront response headers policy (Infrastructure unit). Verify they are present in responses.

### 8. Data Protection Tests (SECURITY-01, SECURITY-05)
| Test | Expected |
|---|---|
| DynamoDB encryption at rest | Enabled (verified in infrastructure) |
| S3 bucket public access | Blocked (verified in infrastructure) |
| API Gateway TLS | TLS 1.2+ enforced |
| Error response with PII | Email masked as `u***@domain.com` |
| Log output with token | No tokens in CloudWatch logs |

### 9. Supply Chain Security (SECURITY-10)
- [ ] `package-lock.json` committed for all packages
- [ ] No `latest` tags in Dockerfiles or CI configs
- [ ] All dependencies from official npm registry
- [ ] No unused dependencies (`npx depcheck` in each package)
- [ ] Vulnerability scanning step documented for CI/CD pipeline

## Running Security Tests
```bash
# Dependency audit
npm audit --all-workspaces

# Static analysis (add eslint-plugin-security)
npx eslint --ext .ts,.tsx packages/ --rule '{"no-eval": "error"}'

# Dynamic testing (requires deployed environment)
# Use OWASP ZAP against the deployed API endpoint
```

## Remediation Priority
1. Critical: Authentication bypass, injection vulnerabilities
2. High: Authorization failures, missing input validation
3. Medium: Missing headers, verbose error messages
4. Low: Informational findings, best practice improvements
