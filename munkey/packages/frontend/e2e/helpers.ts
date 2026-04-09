import { type Page, expect } from '@playwright/test';

/** Seed user credentials (from local-server.ts) */
export const SEED_CHAIR = { email: 'chair@demo.com', password: 'demo1234', name: 'Demo Chair' };
export const SEED_ADMIN = { email: 'admin@demo.com', password: 'demo1234', name: 'Demo Admin' };
export const SEED_DELEGATE = { email: 'delegate@demo.com', password: 'demo1234', name: 'Demo Delegate' };

/** Unique test user for registration tests */
export function freshUser() {
    const id = Date.now().toString(36);
    return { name: `Test User ${id}`, email: `test-${id}@example.com`, password: 'Test1234!' };
}

/** Register a new user via the UI */
export async function registerUser(page: Page, user: { name: string; email: string; password: string }) {
    await page.goto('/register');
    await page.getByLabel('Name').fill(user.name);
    await page.getByLabel('Email').fill(user.email);
    await page.getByLabel('Password').fill(user.password);
    await page.getByTestId('register-form-submit-button').click();
    await expect(page.getByText('Registration successful')).toBeVisible({ timeout: 10_000 });
}

/** Log in via the UI and wait for redirect to /dashboard */
export async function loginUser(page: Page, creds: { email: string; password: string }) {
    await page.goto('/login');
    await page.getByTestId('login-form-email-input').fill(creds.email);
    await page.getByTestId('login-form-password-input').fill(creds.password);
    await page.getByTestId('login-form-submit-button').click();
    await expect(page).toHaveURL('/dashboard', { timeout: 10_000 });
}

/** Log in via API (faster — skips UI) and inject token into sessionStorage */
export async function loginViaApi(page: Page, creds: { email: string; password: string }) {
    const res = await page.request.post('http://localhost:3200/api/auth/login', {
        data: creds,
    });
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    // Navigate to app first so we can set sessionStorage on the right origin
    await page.goto('/');
    await page.evaluate((token: string) => {
        sessionStorage.setItem('munkey-access-token', token);
    }, body.accessToken);
}

/** Create a conference via API and return its ID */
export async function createConferenceViaApi(page: Page, name: string): Promise<string> {
    const token = await page.evaluate(() => sessionStorage.getItem('munkey-access-token'));
    const res = await page.request.post('http://localhost:3200/api/conferences', {
        data: {
            name,
            description: 'E2E test conference',
            startDate: '2026-04-01',
            endDate: '2026-04-03',
            tier: 'free',
        },
        headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.ok()).toBeTruthy();
    const conf = await res.json();
    return conf.conferenceId;
}

/** Add a committee to a conference via API and return the committee */
export async function addCommitteeViaApi(page: Page, confId: string, name: string) {
    const token = await page.evaluate(() => sessionStorage.getItem('munkey-access-token'));
    const res = await page.request.post(`http://localhost:3200/api/conferences/${confId}/committees`, {
        data: { name, topic: 'E2E test topic' },
        headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.ok()).toBeTruthy();
    return res.json();
}
