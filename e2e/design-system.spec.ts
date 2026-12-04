import { expect, test } from '@playwright/test';
import sharp from 'sharp';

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
  await expect(page.getByTestId('panel-projects')).toBeVisible();
  await page.goBack();
  await expect(page).not.toHaveURL(/view=projects/);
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

test('project grid renders one thumbnail and one link per card', async ({
  page,
}) => {
  await page.goto('/?view=projects');
  const cards = page.getByTestId('finder-grid').getByRole('article');
  await expect(cards).not.toHaveCount(0);
  for (const card of await cards.all()) {
    await expect(card.locator('a')).toHaveCount(1);
    await expect(
      card.locator('img, [data-testid="project-thumb-fallback"]'),
    ).toHaveCount(1);
  }
});

test('a missing image never renders as a broken img', async ({ page }) => {
  await page.goto('/?view=projects');
  const media = page
    .getByTestId('finder-grid')
    .locator('img, [data-testid="project-thumb-fallback"]');
  expect(await media.count()).toBeGreaterThan(0);
  for (let i = 0; i < (await media.count()); i += 1) {
    const el = media.nth(i);
    const box = await el.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThan(0);
    if ((await el.evaluate((n) => n.tagName)) === 'IMG') {
      expect(
        await el.evaluate((n: HTMLImageElement) => n.naturalWidth),
      ).toBeGreaterThan(0);
    }
  }
});

test('terminal view is a CRT panel inside a Platinum window', async ({
  page,
}) => {
  await page.goto('/?view=terminal');
  const panel = page.getByTestId('crt-panel');
  await expect(panel).toBeVisible();
  const bg = await panel.evaluate(
    (el) => getComputedStyle(el).backgroundColor,
  );
  expect(bg).toBe('rgb(0, 0, 0)');
  await expect(page.getByLabel('Terminal input')).toBeVisible();
});

test('/projects is not a dead end', async ({ page }) => {
  await page.goto('/projects');
  await expect(
    page.getByTestId('menu-bar').getByRole('link', { name: 'CoastlineRain' }),
  ).toBeVisible();
});

test('404 renders legible ASCII', async ({ page }) => {
  const response = await page.goto('/this-page-does-not-exist');
  expect(response?.status()).toBe(404);
  const art = await page.locator('pre').first().textContent();
  expect(art).toContain('|__   _|  | | |  |__   _|');
  expect(art?.trim().split('\n')).toHaveLength(5);
});

test('secret pages keep the menu bar', async ({ page }) => {
  for (const path of ['/secret', '/Sup3r_s3Cr3T_p4G3']) {
    await page.goto(path);
    await expect(page.getByTestId('menu-bar')).toBeVisible();
  }
});

test('all pages share one content width', async ({ page }) => {
  const width = async (path: string) => {
    await page.goto(path);
    return page
      .getByTestId('window')
      .evaluate((el) => el.getBoundingClientRect().width);
  };
  const home = await width('/');
  const projects = await width('/projects');
  const tty = await width('/tty');
  expect(Math.abs(home - projects)).toBeLessThanOrEqual(1);
  expect(Math.abs(home - tty)).toBeLessThanOrEqual(1);
});

test('no element uses backdrop blur', async ({ page }) => {
  await page.goto('/');
  const blurred = await page.evaluate(() =>
    [...document.querySelectorAll('*')]
      .map((el) => getComputedStyle(el).backdropFilter)
      .filter((v) => v && v !== 'none'),
  );
  expect(blurred).toEqual([]);
});

test('320px has no horizontal overflow and keeps a window margin', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
  const margin = await page
    .getByTestId('window')
    .evaluate((el) => el.getBoundingClientRect().left);
  expect(margin).toBeGreaterThanOrEqual(8);
  await expect(page.getByTestId('status-bar')).toBeHidden();
  await page
    .getByTestId('menu-bar')
    .getByText('Menu', { exact: true })
    .click();
  await expect(
    page.getByTestId('menu-bar').getByRole('link', { name: 'Projects' }),
  ).toBeVisible();
});

test('forced colors hides the desktop canvas', async ({ browser }) => {
  const context = await browser.newContext({ forcedColors: 'active' });
  const page = await context.newPage();
  await page.goto('/');
  const display = await page
    .locator('canvas')
    .evaluate((el) => getComputedStyle(el).display);
  expect(display).toBe('none');
  await context.close();
});

test('reduced motion still renders the page with a single canvas', async ({
  browser,
}) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('canvas')).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await context.close();
});

test('project card body copy meets the 15px floor', async ({ page }) => {
  await page.goto('/?view=projects');
  const size = await page
    .getByTestId('finder-grid')
    .locator('article p')
    .first()
    .evaluate((el) => getComputedStyle(el).fontSize);
  expect(Number.parseFloat(size)).toBeGreaterThanOrEqual(15);
});

test('each landing view has a heading outline with no skipped levels', async ({
  page,
}) => {
  for (const view of ['', 'projects', 'terminal']) {
    await page.goto(`/?view=${view}`);
    const levels = await page
      .locator('h1,h2,h3,h4,h5,h6')
      .evaluateAll((els) =>
        els
          .filter((el) => !el.closest('[hidden]'))
          .map((el) => Number(el.tagName.slice(1))),
      );
    expect(levels[0], view).toBe(1);
    for (let i = 1; i < levels.length; i += 1) {
      expect(levels[i] - levels[i - 1], `${view} at ${i}`).toBeLessThanOrEqual(
        1,
      );
    }
  }
});

test('desktop shader paints a non-uniform dithered surface', async ({
  page,
}) => {
  await page.goto('/');
  const box = await page.locator('canvas').boundingBox();
  expect(box?.width ?? 0).toBeGreaterThan(0);
  expect(box?.height ?? 0).toBeGreaterThan(0);

  // Sample the desktop margin left of the window (the window is 960px wide and
  // centred, so x=16..48 is wallpaper). A painted dither has >1 colour.
  const shot = await page.screenshot({
    clip: { x: 16, y: 140, width: 32, height: 32 },
  });
  const { data, info } = await sharp(shot)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const colors = new Set<string>();
  for (let i = 0; i < data.length; i += info.channels) {
    colors.add(`${data[i]},${data[i + 1]},${data[i + 2]}`);
  }
  expect(colors.size).toBeGreaterThan(1);
});

test('Back preserves the browser scroll position', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 500 });
  await page.goto('/');
  const target = await page.evaluate(() => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const y = Math.max(0, Math.floor(max * 0.8));
    window.scrollTo(0, y);
    return y;
  });
  expect(target).toBeGreaterThan(50);

  await page.getByRole('tab', { name: 'Projects' }).click();
  await expect(page).toHaveURL(/view=projects/);

  await page.goBack();
  await expect(page).not.toHaveURL(/view=projects/);
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(50);
});
