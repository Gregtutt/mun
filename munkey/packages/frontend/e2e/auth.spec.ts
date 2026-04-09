import { test, expect } from '@playwright/test';
import { freshUser, registerUser, loginUser, SEED_CHAIR } from './helpers';

test.describe('Authentication', () => {
    test.describe('Registration', () => {
        test('registers a new user and shows success message', async ({ page }) => {
            const user = freshUser();
            await registerUser(page, user);
            await expect(page.getByRole('button', { name: 'Log in now' })).toBeVisible();
        });

        test('shows error for duplicate email', async ({ page }) => {
            await page.goto('/register');
            await page.getByLabel('Name').fill('Duplicate');
            await page.getByLabel('Email').fill(SEED_CHAIR.email);
            await page.getByLabel('Password').fill('Test1234!');
            await page.getByTestId('register-form-submit-button').click();
            await expect(page.getByText(/already exists|conflict/i)).toBeVisible({ timeout: 10_000 });
        });

        test('shows validation — required fields', async ({ page }) => {
            await page.goto('/register');
            await page.getByTestId('register-form-submit-button').click();
            await expect(page).toHaveURL('/register');
        });
    });

    test.describe('Login', () => {
        test('logs in with seed chair account and redirects to dashboard', async ({ page }) => {
            await loginUser(page, SEED_CHAIR);
            await expect(page.getByText('My Conferences')).toBeVisible();
        });

        test('shows error for wrong password', async ({ page }) => {
            await page.goto('/login');
            await page.getByTestId('login-form-email-input').fill(SEED_CHAIR.email);
            await page.getByTestId('login-form-password-input').fill('wrongpassword');
            await page.getByTestId('login-form-submit-button').click();
            await expect(page.getByRole('alert')).toBeVisible({ timeout: 10_000 });
        });

        test('shows error for non-existent user', async ({ page }) => {
            await page.goto('/login');
            await page.getByTestId('login-form-email-input').fill('nobody@example.com');
            await page.getByTestId('login-form-password-input').fill('whatever');
            await page.getByTestId('login-form-submit-button').click();
            await expect(page.getByRole('alert')).toBeVisible({ timeout: 10_000 });
        });

        test('register then login flow', async ({ page }) => {
            const user = freshUser();
            await registerUser(page, user);
            await page.getByRole('button', { name: 'Log in now' }).click();
            await expect(page).toHaveURL('/login');
            await loginUser(page, user);
            await expect(page.getByText('My Conferences')).toBeVisible();
        });

        test('Google sign-in button is visible', async ({ page }) => {
            await page.goto('/login');
            await expect(page.getByTestId('login-form-google-button')).toBeVisible();
        });
    });

    test.describe('Join Page', () => {
        test('renders PIN input and join button', async ({ page }) => {
            await page.goto('/join');
            await expect(page.getByRole('heading', { name: 'Join Committee' })).toBeVisible();
            await expect(page.getByTestId('join-form-pin-input')).toBeVisible();
            await expect(page.getByTestId('join-form-submit-button')).toBeDisabled();
        });

        test('join button enables when 6 digits entered', async ({ page }) => {
            await page.goto('/join');
            await page.getByTestId('join-form-pin-input').fill('123456');
            await expect(page.getByTestId('join-form-submit-button')).toBeEnabled();
        });

        test('PIN input rejects non-numeric characters', async ({ page }) => {
            await page.goto('/join');
            await page.getByTestId('join-form-pin-input').fill('abc123');
            const value = await page.getByTestId('join-form-pin-input').inputValue();
            expect(value).toMatch(/^\d*$/);
        });
    });
});
