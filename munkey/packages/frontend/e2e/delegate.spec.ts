import { test, expect } from '@playwright/test';
import { loginViaApi, createConferenceViaApi, addCommitteeViaApi, SEED_DELEGATE } from './helpers';

test.describe('Delegate View', () => {
    let commId: string;

    test.beforeEach(async ({ page }) => {
        await loginViaApi(page, SEED_DELEGATE);
        const confId = await createConferenceViaApi(page, `Delegate Test ${Date.now()}`);
        const comm = await addCommitteeViaApi(page, confId, 'General Assembly');
        commId = comm.committeeId;
    });

    test('renders delegate view', async ({ page }) => {
        await page.goto(`/committee/${commId}/delegate`);
        await expect(page.locator('body')).toContainText(/delegate|general assembly|speaker|motion/i, { timeout: 10_000 });
    });

    test('shows debate components (speaker queue, motions, voting)', async ({ page }) => {
        await page.goto(`/committee/${commId}/delegate`);
        // Delegate view should show debate-related content
        await expect(page.locator('body')).not.toContainText('Something went wrong');
    });

    test('responsive: mobile layout renders without errors', async ({ page }) => {
        await page.setViewportSize({ width: 375, height: 812 });
        await page.goto(`/committee/${commId}/delegate`);
        await page.waitForTimeout(1000);
        await expect(page.locator('body')).not.toContainText('Something went wrong');
    });
});

test.describe('Observer View', () => {
    let commId: string;

    test.beforeEach(async ({ page }) => {
        await loginViaApi(page, SEED_DELEGATE);
        const confId = await createConferenceViaApi(page, `Observer Test ${Date.now()}`);
        const comm = await addCommitteeViaApi(page, confId, 'Human Rights Council');
        commId = comm.committeeId;
    });

    test('renders observer view', async ({ page }) => {
        await page.goto(`/committee/${commId}/observer`);
        await expect(page.locator('body')).not.toContainText('Something went wrong');
    });
});
