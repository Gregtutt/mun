import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright E2E config for MUN-key.
 *
 * Requires both backend (port 3200) and frontend (port 3100) running.
 * Start them before running tests:
 *   - DynamoDB Local: docker run -p 8000:8000 amazon/dynamodb-local
 *   - DB setup:       npm run dev:db-setup   (from munkey root)
 *   - Backend:        npm run dev:backend     (from munkey root)
 *   - Frontend:       npm run dev:frontend    (from munkey root)
 *
 * Or use the webServer config below to auto-start them.
 */
export default defineConfig({
    testDir: './e2e',
    fullyParallel: false, // sequential — tests share state (auth, conferences)
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 1 : 0,
    workers: 1,
    reporter: process.env.CI ? 'github' : 'html',
    timeout: 30_000,
    expect: { timeout: 10_000 },

    use: {
        baseURL: 'http://localhost:3100',
        trace: 'on-first-retry',
        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
    },

    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
    ],

    /* Uncomment to auto-start servers (requires DynamoDB Local running on 8000):
    webServer: [
        {
            command: 'DYNAMODB_ENDPOINT=http://localhost:8000 npx tsx src/local-server.ts',
            cwd: '../backend',
            port: 3200,
            reuseExistingServer: !process.env.CI,
            timeout: 15_000,
        },
        {
            command: 'npx vite --port 3100',
            port: 3100,
            reuseExistingServer: !process.env.CI,
            timeout: 15_000,
        },
    ],
    */
});
