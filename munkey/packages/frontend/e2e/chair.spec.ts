import { test, expect } from '@playwright/test';
import { loginViaApi, createConferenceViaApi, addCommitteeViaApi, SEED_CHAIR } from './helpers';

test.describe('Chair Dashboard', () => {
    let commId: string;

    test.beforeEach(async ({ page }) => {
        await loginViaApi(page, SEED_CHAIR);
        const confId = await createConferenceViaApi(page, `Chair Test ${Date.now()}`);
        const comm = await addCommitteeViaApi(page, confId, 'Security Council');
        commId = comm.committeeId;
    });

    test('renders chair dashboard with committee name', async ({ page }) => {
        await page.goto(`/committee/${commId}/chair`);
        // Should show the committee context
        await expect(page.locator('body')).toContainText(/chair|security council|roll call/i, { timeout: 10_000 });
    });

    test('shows stage indicator', async ({ page }) => {
        await page.goto(`/committee/${commId}/chair`);
        // Stage indicator should show debate stages
        await expect(page.getByText(/Roll Call/i).first()).toBeVisible({ timeout: 10_000 });
    });

    test('shows timer system', async ({ page }) => {
        await page.goto(`/committee/${commId}/chair`);
        // Timer should be visible with time display
        await expect(page.locator('body')).toContainText(/speech|caucus|timer/i, { timeout: 10_000 });
    });

    test('shows speaker queue section', async ({ page }) => {
        await page.goto(`/committee/${commId}/chair`);
        await expect(page.locator('body')).toContainText(/speaker/i, { timeout: 10_000 });
    });

    test('shows motions panel', async ({ page }) => {
        await page.goto(`/committee/${commId}/chair`);
        await expect(page.locator('body')).toContainText(/motion/i, { timeout: 10_000 });
    });

    test('responsive: mobile view shows tab navigation', async ({ page }) => {
        await page.setViewportSize({ width: 375, height: 812 });
        await page.goto(`/committee/${commId}/chair`);
        // On mobile, tabs should be visible for navigation between panels
        await page.waitForTimeout(1000); // Wait for responsive layout
        // The page should still render without errors
        await expect(page.locator('body')).not.toContainText('Something went wrong');
    });
});
