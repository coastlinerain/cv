import { expect, test } from '@playwright/test';

// Smoke tests over the static build (served by `astro preview`). Each critical
// path asserts that its key landmark renders; interactions exercise the
// client-hydrated islands (hero + CLI).

test('homepage renders the hero', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'CoastlineRain' }),
  ).toBeVisible();
});

test('terminal (tty) accepts the help command', async ({ page }) => {
  await page.goto('/tty');

  const input = page.getByLabel('Terminal input');
  await input.scrollIntoViewIfNeeded();

  // `client:visible` hydration starts once the terminal scrolls into view;
  // give it a beat to attach React handlers before typing.
  await page.waitForTimeout(400);

  await input.fill('help');
  await input.press('Enter');

  // `help` prints the command registry, one command per line.
  await expect(page.getByText('whoami', { exact: false })).toBeVisible();
  await expect(page.getByText('list all commands')).toBeVisible();
});

test('navigates to /projects', async ({ page }) => {
  await page.goto('/projects');
  await expect(page.getByRole('heading', { name: 'Projects' })).toBeVisible();
});

test('navigates to /secret', async ({ page }) => {
  await page.goto('/secret');
  await expect(page.getByText('you found the secret')).toBeVisible();
});

test('404 page renders for an unknown route', async ({ page }) => {
  const response = await page.goto('/this-page-does-not-exist');
  expect(response?.status()).toBe(404);
  await expect(page.getByText('command not found')).toBeVisible();
});

test('contact form renders', async ({ page }) => {
  await page.goto('/');
  const form = page.locator('form[name="contact"]');
  await expect(form).toBeVisible();
  await expect(page.locator('#contact-name')).toBeVisible();
  await expect(page.locator('#contact-email')).toBeVisible();
  await expect(page.locator('#contact-message')).toBeVisible();
});
