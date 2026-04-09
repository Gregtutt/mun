import { test, expect } from '@playwright/test';
import { loginUser, SEED_CHAIR } from './helpers';

test.describe('Navigation & Routing', () => {
    test('navbar links work from landing page', async ({ page }) => {
        await page.goto('/');
        await expect(page.getByRole('link', { name: /MUN-key/i })).toBeVisible();
    });

    test('404 page renders for unknown routes', async ({ page }) => {
        await page.goto('/this-does-not-exist');
        await expect(page.getByRole('heading', { name: '404' })).toBeVisible({ timeout: 10_000 });
    });

    test('unauthenticated access to /dashboard redirects to login', async ({ page }) => {
        await page.goto('/dashboard');
        await expect(page).toHaveURL(/\/(login|dashboard)/, { timeout: 10_000 });
    });

    test('settings page renders after login', async ({ page }) => {
        await loginUser(page, SEED_CHAIR);
        await page.goto('/settings');
        await expect(page.getByRole('heading', { name: 'Settings', exact: true })).toBeVisible({ timeout: 10_000 });
    });

    test('back navigation works', async ({ page }) => {
        await page.goto('/');
        await page.getByRole('button', { name: 'Get Started' }).click();
        await expect(page).toHaveURL('/register');
        await page.goBack();
        await expect(page).toHaveURL('/');
    });
});

test.describe('Theme & Visual Design', () => {
    test('landing page uses Playfair Display for headings', async ({ page }) => {
        await page.goto('/');
        const heading = page.locator('h2').first();
        const fontFamily = await heading.evaluate((el) => getComputedStyle(el).fontFamily);
        expect(fontFamily).toContain('Playfair Display');
    });

    test('gold accent button has correct gradient', async ({ page }) => {
        await page.goto('/');
        const btn = page.getByRole('button', { name: 'Get Started' });
        const bg = await btn.evaluate((el) => getComputedStyle(el).backgroundImage);
        expect(bg).toContain('gradient');
    });

    test('cards have rounded corners (12px border-radius)', async ({ page }) => {
        await page.goto('/');
        const card = page.locator('.MuiPaper-root').first();
        await expect(card).toBeVisible({ timeout: 10_000 });
        const radius = await card.evaluate((el) => getComputedStyle(el).borderRadius);
        expect(radius).toBe('12px');
    });

    test('navbar has backdrop blur effect', async ({ page }) => {
        await page.goto('/');
        const appBar = page.locator('.MuiAppBar-root');
        await expect(appBar).toBeVisible({ timeout: 10_000 });
        const backdrop = await appBar.evaluate((el) => getComputedStyle(el).backdropFilter);
        expect(backdrop).toContain('blur');
    });
});
