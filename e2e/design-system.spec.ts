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

test('landing has exactly one h1 with the owner name', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'CoastlineRain',
  );
});

test('deep link selects the terminal tab', async ({ page }) => {
  await page.goto('/?view=terminal');
  await expect(page.getByRole('tab', { name: 'Terminal' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(page.getByTestId('panel-terminal')).toBeVisible();
});

test('switching tabs updates the URL and Back restores the previous view', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('tab', { name: 'Projects' }).click();
  await expect(page).toHaveURL(/view=projects/);
  await page.goBack();
  await expect(page.getByRole('tab', { name: 'Résumé' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
});

test('status bar shows the count and GitHub only', async ({ page }) => {
  await page.goto('/');
  const bar = page.getByTestId('status-bar');
  await expect(bar).toContainText('items');
  await expect(bar.getByRole('link', { name: 'GitHub' })).toBeVisible();
  await expect(bar.locator('a[href^="mailto:"]')).toHaveCount(0);
  await expect(bar.locator('a[href="/tty"]')).toHaveCount(0);
});

test('switching views resets scroll', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto('/');
  await page.evaluate(() => window.scrollTo(0, 800));
  await page.getByRole('tab', { name: 'Terminal' }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test('prose is capped at 68 characters', async ({ page }) => {
  await page.goto('/');
  const { max, threshold } = await page
    .getByTestId('content-column')
    .evaluate((el) => {
      // `ch` resolves to px at computed-value time, so measure one `ch` in the
      // element's own font and compare the cap against it.
      const probe = document.createElement('span');
      probe.style.width = '1ch';
      probe.style.position = 'absolute';
      probe.style.visibility = 'hidden';
      probe.style.font = getComputedStyle(el).font;
      el.appendChild(probe);
      const ch = probe.getBoundingClientRect().width;
      probe.remove();
      return {
        max: Number.parseFloat(getComputedStyle(el).maxWidth),
        threshold: ch * 68,
      };
    });
  expect(max).toBeLessThanOrEqual(threshold + 1);
});
