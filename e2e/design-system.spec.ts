import { expect, test } from '@playwright/test';

// Design-system invariants asserted over the built site. These are the only
// tests that can see computed styles, so every visual guarantee in the
// Platinum spec lives here.

test('html paints the Platinum face', async ({ page }) => {
  await page.goto('/');
  const bg = await page.evaluate(
    () => getComputedStyle(document.documentElement).backgroundColor,
  );
  expect(bg).toBe('rgb(221, 221, 221)');
});

test('no interactive chrome has a rounded corner', async ({ page }) => {
  await page.goto('/');
  const radii = await page.evaluate(() =>
    [
      ...document.querySelectorAll(
        'a, button, article, section, header, footer',
      ),
    ]
      .map((el) => getComputedStyle(el).borderTopLeftRadius)
      .filter((r) => r !== '0px'),
  );
  expect(radii).toEqual([]);
});

test('menu bar is present on every route', async ({ page }) => {
  for (const path of ['/', '/projects', '/tty', '/this-does-not-exist']) {
    await page.goto(path);
    await expect(page.getByTestId('menu-bar')).toBeVisible();
    await expect(
      page.getByTestId('menu-bar').getByRole('link', { name: 'Projects' }),
    ).toBeVisible();
  }
});
