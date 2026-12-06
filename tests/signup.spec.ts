// Example signup tests. Change the labels, button names and URL patterns to match your app,
// then run with APP_URL pointing at it.
import { test, expect } from '@playwright/test';
import { createInbox, waitForEmail, extractLink, extractCode } from './helpers/inbox';

test.skip(!process.env.APP_URL, 'Set APP_URL to run the signup examples against your app');

test('a new user can sign up and verify their email (link)', async ({ page }) => {
  const inbox = await createInbox();

  await page.goto('/signup');
  await page.getByLabel('Email').fill(inbox.address);
  await page.getByLabel('Password').fill('Correct-Horse-42');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText('Check your inbox')).toBeVisible();

  const email = await waitForEmail(inbox.local, { subject: 'Verify' });
  await page.goto(extractLink(email, /\/verify/));
  await expect(page.getByText('Your email is verified')).toBeVisible();
});

test('a user can log in with an emailed one-time code (OTP)', async ({ page }) => {
  const inbox = await createInbox();

  await page.goto('/login');
  await page.getByLabel('Email').fill(inbox.address);
  await page.getByRole('button', { name: 'Email me a code' }).click();

  const email = await waitForEmail(inbox.local, { subject: 'code' });
  await page.getByLabel('Verification code').fill(extractCode(email));
  await page.getByRole('button', { name: 'Verify' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
});
