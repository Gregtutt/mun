import { test, expect } from '@playwright/test';

test.describe('Landing Page', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');
    });

    test('renders hero section with headline and CTAs', async ({ page }) => {
        await expect(page.getByText('Unlock the Future of')).toBeVisible();
        await expect(page.getByText('Model UN', { exact: true })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Get Started' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Join a Committee' })).toBeVisible();
    });

    test('renders all 8 feature cards', async ({ page }) => {
        const features = ['Dual Timers', 'Roll Call & Quorum', 'Speaker Management', 'Voting Procedures', 'Motion Engine', 'AI Advisor', 'Multi-Committee', 'Analytics & Export'];
        for (const title of features) {
            await expect(page.getByRole('heading', { name: title })).toBeVisible();
        }
    });

    test('renders all 4 role cards', async ({ page }) => {
        const roles = ['Admin / Organizer', 'Chair', 'Delegate', 'Observer / Press'];
        for (const role of roles) {
            await expect(page.getByRole('heading', { name: role })).toBeVisible();
        }
    });

    test('renders navbar with logo and nav links', async ({ page }) => {
        await expect(page.getByRole('link', { name: /MUN-key/i })).toBeVisible();
    });

    test('"Get Started" navigates to /register', async ({ page }) => {
        await page.getByRole('button', { name: 'Get Started' }).click();
        await expect(page).toHaveURL('/register');
    });

    test('"Join a Committee" navigates to /join', async ({ page }) => {
        await page.getByRole('button', { name: 'Join a Committee' }).click();
        await expect(page).toHaveURL('/join');
    });

    test('renders footer', async ({ page }) => {
        await expect(page.getByText('MUN-key — The modern platform for Model United Nations')).toBeVisible();
    });
});
