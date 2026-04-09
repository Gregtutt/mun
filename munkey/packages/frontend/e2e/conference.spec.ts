import { test, expect } from '@playwright/test';
import { loginUser, loginViaApi, createConferenceViaApi, addCommitteeViaApi, SEED_CHAIR, SEED_ADMIN } from './helpers';

test.describe('Conference Management', () => {
    test.describe('User Dashboard', () => {
        test('shows dashboard with create button', async ({ page }) => {
            await loginUser(page, SEED_CHAIR);
            // Dashboard should show "My Conferences" heading and create button
            await expect(page.getByRole('heading', { name: 'My Conferences' })).toBeVisible({ timeout: 10_000 });
            await expect(page.getByRole('button', { name: /create conference/i })).toBeVisible();
        });

        test('"Create Conference" button navigates to create page', async ({ page }) => {
            await loginUser(page, SEED_CHAIR);
            await page.getByRole('button', { name: /create conference/i }).first().click();
            await expect(page).toHaveURL('/conference/new/create');
        });
    });

    test.describe('Create Conference', () => {
        test('creates a conference via UI and redirects to dashboard', async ({ page }) => {
            await loginUser(page, SEED_ADMIN);
            await page.goto('/conference/new/create');
            await expect(page.getByRole('heading', { name: 'Create Conference' })).toBeVisible();

            await page.getByLabel('Conference Name').fill('E2E Test Conference');
            await page.getByLabel('Description').fill('Created by Playwright');
            await page.getByLabel('Start Date').fill('2026-04-01');
            await page.getByLabel('End Date').fill('2026-04-03');
            await page.getByTestId('conference-submit-button').click();

            await expect(page).toHaveURL(/\/conference\//, { timeout: 10_000 });
            await expect(page.getByText('E2E Test Conference')).toBeVisible();
        });

        test('shows error when name is missing', async ({ page }) => {
            await loginUser(page, SEED_ADMIN);
            await page.goto('/conference/new/create');
            await page.getByLabel('Start Date').fill('2026-04-01');
            await page.getByLabel('End Date').fill('2026-04-03');
            await page.getByTestId('conference-submit-button').click();
            await expect(page).toHaveURL('/conference/new/create');
        });
    });

    test.describe('Conference Dashboard', () => {
        let confId: string;

        test.beforeEach(async ({ page }) => {
            await loginViaApi(page, SEED_ADMIN);
            confId = await createConferenceViaApi(page, `Dashboard Test ${Date.now()}`);
        });

        test('displays conference name and stats', async ({ page }) => {
            await page.goto(`/conference/${confId}`);
            await expect(page.getByText(/Dashboard Test/)).toBeVisible({ timeout: 10_000 });
            // Stat cards use caption labels
            await expect(page.locator('text=Committees').first()).toBeVisible();
            await expect(page.locator('text=Delegates').first()).toBeVisible();
        });

        test('shows "no committees" message initially', async ({ page }) => {
            await page.goto(`/conference/${confId}`);
            await expect(page.getByText(/no committees yet/i)).toBeVisible({ timeout: 10_000 });
        });

        test('adds a committee via dialog', async ({ page }) => {
            await page.goto(`/conference/${confId}`);
            await page.getByTestId('committee-add-button').click();

            // Dialog heading
            await expect(page.getByRole('heading', { name: 'Add Committee' })).toBeVisible();
            await page.getByLabel('Committee Name').fill('DISEC');
            await page.getByLabel('Topic').fill('Nuclear Disarmament');
            await page.getByRole('button', { name: 'Add' }).click();

            await expect(page.getByText('DISEC')).toBeVisible({ timeout: 10_000 });
        });

        test('committee card shows PIN and stage badge', async ({ page }) => {
            await addCommitteeViaApi(page, confId, 'SPECPOL');
            await page.goto(`/conference/${confId}`);

            await expect(page.getByText('SPECPOL')).toBeVisible({ timeout: 10_000 });
            await expect(page.getByText(/PIN:/)).toBeVisible();
            await expect(page.getByText(/Roll Call/i).first()).toBeVisible();
        });

        test('clicking committee card navigates to chair dashboard', async ({ page }) => {
            const comm = await addCommitteeViaApi(page, confId, 'ECOSOC');
            await page.goto(`/conference/${confId}`);
            await page.getByText('ECOSOC').click();
            await expect(page).toHaveURL(new RegExp(`/committee/${comm.committeeId}/chair`), { timeout: 10_000 });
        });

        test('join methods section is visible', async ({ page }) => {
            await page.goto(`/conference/${confId}`);
            await expect(page.getByRole('heading', { name: 'Join Methods' })).toBeVisible({ timeout: 10_000 });
            await expect(page.getByText('PIN Code')).toBeVisible();
            await expect(page.getByText('Invite Link')).toBeVisible();
            await expect(page.getByText('QR Code')).toBeVisible();
        });
    });
});
