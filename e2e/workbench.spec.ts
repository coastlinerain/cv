import { expect, test } from '@playwright/test';

test('display and body faces are loaded from real font faces', async ({
  page,
}) => {
  await page.goto('/');
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts]
      .filter((face) => face.status === 'loaded')
      .map((face) => face.family);
  });
  expect(loaded).toEqual(
    expect.arrayContaining([expect.stringContaining('Departure Mono')]),
  );
  expect(loaded).toEqual(
    expect.arrayContaining([expect.stringContaining('IBM Plex Sans')]),
  );
  await expect(page.locator('h1')).toHaveCSS('font-family', /Departure Mono/);
});

test('window uses a 2px outline, hard shadow, and status line', async ({
  page,
}) => {
  await page.goto('/');
  const win = page.getByTestId('window');
  const style = await win.evaluate((el) => {
    const c = getComputedStyle(el);
    return {
      border: c.borderTopWidth,
      radius: c.borderTopLeftRadius,
      shadow: c.boxShadow,
    };
  });
  expect(style.border).toBe('2px');
  expect(style.radius).toBe('0px');
  expect(style.shadow).toContain('4px 4px 0px 0px');
  expect(style.shadow).toContain('rgb(8, 58, 124)');
  await expect(page.getByTestId('status-bar')).toContainText(
    'Workbench 39.106',
  );
});

for (const path of ['/', '/projects', '/tty', '/secret']) {
  test(`shell is present on ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByTestId('screen-bar')).toBeVisible();
    await expect(page.getByTestId('icon-rail')).toBeVisible();
    await expect(page.getByTestId('icon-rail').getByRole('link')).toHaveCount(6);
  });
}

test('rail marks the current route', async ({ page }) => {
  await page.goto('/projects');
  await expect(
    page.getByTestId('icon-rail').getByRole('link', { name: 'Projects' }),
  ).toHaveAttribute('aria-current', 'page');
});

test('clock fills in after hydration', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByLabel('Local time')).toHaveText(/^\d{2}:\d{2}$/);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('rail navigation works and the clock shows a placeholder', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByLabel('Local time')).toHaveText('--:--');
    await page
      .getByTestId('icon-rail')
      .getByRole('link', { name: 'Projects' })
      .click();
    await expect(page).toHaveURL('/projects');
  });
});

test('home is the résumé with one h1 and no tabs', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.getByRole('tab')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(3);
});

test('dates sit in a 7.5rem gutter', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const cols = await page
    .locator('.entry')
    .first()
    .evaluate((el) => getComputedStyle(el).gridTemplateColumns);
  expect(cols.startsWith('120px')).toBe(true);
});

test('a long job title does not scroll the page at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  await page.locator('.entry h3').first().evaluate((el) => {
    el.textContent = 'PrincipalStaffPlatformInfrastructureEngineer'.repeat(2);
  });
  await page.locator('.entry-description').first().evaluate((el) => {
    el.textContent = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
  });
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});

test('skip link moves focus into the content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await skip.press('Enter');
  await expect(page.locator('#content')).toBeFocused();
});

test('optional résumé fields render no empty elements', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.entry')).toHaveCount(4);
  expect(
    await page
      .locator(
        '.entry-date:empty, .entry-description:empty, .entry-subtitle:empty',
      )
      .count(),
  ).toBe(0);
});

test('print hides chrome and keeps the email', async ({ page }) => {
  await page.emulateMedia({ media: 'print' });
  await page.goto('/');
  await expect(page.getByTestId('screen-bar')).toBeHidden();
  await expect(page.getByTestId('icon-rail')).toBeHidden();
  await expect(page.getByRole('link', { name: /@/ })).toBeVisible();
  const breakInside = await page
    .locator('.entry')
    .first()
    .evaluate((el) => getComputedStyle(el).breakInside);
  expect(breakInside).toBe('avoid');
});

test('projects render as a disk grid with commas, not dots', async ({
  page,
}) => {
  await page.goto('/projects');
  const grid = page.getByTestId('disk-grid');
  await expect(grid.getByRole('article')).toHaveCount(5);
  for (const card of await grid.getByRole('article').all()) {
    await expect(card.locator('a')).toHaveCount(1);
    await expect(
      card.locator('img, [data-testid="project-thumb-fallback"]'),
    ).toHaveCount(1);
  }
  await expect(grid).not.toContainText('·');
});

test('a long project title wraps at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/projects');
  await expect(page.getByTestId('disk-grid')).toBeVisible();
  await page.locator('article h2').first().evaluate((el) => {
    el.textContent = 'AVeryLongProjectNameThatKeepsGoing'.repeat(3);
  });
  await page.locator('.disk__stack li').first().evaluate((el) => {
    el.textContent = 'supercalifragilisticexpialidocious'.repeat(3);
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    ),
  ).toBeLessThanOrEqual(1);
});

test('project detail shows the shot, a spec row, and a way back', async ({
  page,
}) => {
  await page.goto('/projects/project-1');
  await expect(
    page.getByTestId('window').locator('img').first(),
  ).toBeVisible();
  const spec = page.locator('dl');
  await expect(spec).toContainText('Stack');
  await expect(spec).toContainText('Source');
  await expect(
    page.getByRole('link', { name: 'Back to projects' }),
  ).toBeVisible();
});

test('404 is a Guru screen with a keyboard-reachable restart', async ({
  page,
}) => {
  await page.goto('/404');
  await expect(page.getByTestId('screen-bar')).toHaveCount(0);
  await expect(page.getByTestId('icon-rail')).toHaveCount(0);
  await expect(
    page.getByText('Software Failure.', { exact: false }),
  ).toBeVisible();
  const restart = page.getByRole('link', { name: 'Restart' });
  await expect(restart).toBeVisible();
  await restart.focus();
  await expect(restart).toBeFocused();
  await restart.click();
  await expect(page).toHaveURL('/');
});

test('terminal keeps the CRT at 16px with a faint scanline', async ({
  page,
}) => {
  await page.goto('/tty');
  const panel = page.getByTestId('crt-panel');
  await expect(panel).toHaveCSS('font-size', '16px');
  const overlay = await panel.evaluate(
    (el) => getComputedStyle(el, '::after').backgroundImage,
  );
  expect(overlay).toMatch(/rgba\(0, 0, 0, 0\.1\)/);
});

test('no text renders below 12px', async ({ page }) => {
  for (const path of ['/', '/about', '/now', '/projects', '/projects/project-1', '/tty', '/secret']) {
    await page.goto(path);
    const smallest = await page.evaluate(() => {
      const sizes = [...document.querySelectorAll('body *')]
        .filter(
          (el) =>
            el.childNodes.length === 1 &&
            el.firstChild?.nodeType === Node.TEXT_NODE &&
            el.textContent?.trim(),
        )
        .map((el) => Number.parseFloat(getComputedStyle(el).fontSize));
      return sizes.length ? Math.min(...sizes) : 0;
    });
    expect(smallest, path).toBeGreaterThanOrEqual(12);
  }
});

test('focus ring is 2px solid on the desktop', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const ring = await page.evaluate(() => {
    const el = document.activeElement as HTMLElement;
    const c = getComputedStyle(el);
    return { width: c.outlineWidth, style: c.outlineStyle };
  });
  expect(ring.style).toBe('solid');
  expect(ring.width).toBe('2px');
});

test('about page renders as a document', async ({ page }) => {
  await page.goto('/about');
  await expect(
    page.getByRole('heading', { level: 1, name: 'About' }),
  ).toBeVisible();
  await expect(page.getByTestId('window')).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 2, name: 'Currently' }),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'GitHub' })).toBeVisible();
});

test('about icon navigates and marks itself current', async ({ page }) => {
  await page.goto('/');
  const rail = page.getByTestId('icon-rail');
  await expect(rail.getByRole('link')).toHaveCount(6);
  await rail.getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL('/about');
  await expect(rail.getByRole('link', { name: 'About' })).toHaveAttribute(
    'aria-current',
    'page',
  );
});

test('now replaces contact in the rail and marks itself current', async ({
  page,
}) => {
  await page.goto('/');
  const rail = page.getByTestId('icon-rail');
  await expect(rail.getByRole('link')).toHaveCount(6);
  await expect(rail.locator('a[href^="mailto:"]')).toHaveCount(0);
  await rail.getByRole('link', { name: 'Now' }).click();
  await expect(page).toHaveURL('/now');
  await expect(rail.getByRole('link', { name: 'Now' })).toHaveAttribute(
    'aria-current',
    'page',
  );
});

test('contact stays reachable from about', async ({ page }) => {
  await page.goto('/about');
  await expect(page.getByRole('link', { name: 'Email' })).toHaveAttribute(
    'href',
    /^mailto:/,
  );
});

for (const width of [320, 360]) {
  test(`mobile rail shows six icons in a 3x2 grid at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const items = page.getByTestId('icon-rail').getByRole('listitem');
    await expect(items).toHaveCount(6);
    const tops = await items.evaluateAll((els) =>
      els.map((el) => Math.round(el.getBoundingClientRect().top)),
    );
    expect(new Set(tops).size).toBe(2);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      ),
    ).toBeLessThanOrEqual(1);
  });
}

test('trash page shows an empty bin', async ({ page }) => {
  await page.goto('/trash');
  await expect(
    page.getByRole('heading', { level: 1, name: 'The Trash is empty.' }),
  ).toBeVisible();
  await expect(page.getByTestId('status-bar')).toContainText('0 objects');
  await expect(page.locator('.trash-art')).toBeVisible();
});

test('trash icon opens the empty trash and marks itself current', async ({
  page,
}) => {
  await page.goto('/');
  const rail = page.getByTestId('icon-rail');
  await rail.getByRole('link', { name: 'Trash' }).click();
  await expect(page).toHaveURL('/trash');
  await expect(rail.getByRole('link', { name: 'Trash' })).toHaveAttribute(
    'aria-current',
    'page',
  );
});

test('no navigation link points at the secret page', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByTestId('icon-rail').locator('a[href="/secret"]'),
  ).toHaveCount(0);
  await page.goto('/secret');
  await expect(page.getByTestId('window')).toBeVisible();
});

test('trash empty state fits at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/trash');
  const art = await page.locator('.trash-art').boundingBox();
  expect(art?.width ?? 0).toBeGreaterThan(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    ),
  ).toBeLessThanOrEqual(1);
});

test('now page shows the snapshot and its date', async ({ page }) => {
  await page.goto('/now');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Now' }),
  ).toBeVisible();
  await expect(page.getByTestId('window')).toContainText('coastlinerain.now');
  await expect(page.getByTestId('status-bar')).toContainText(
    'last updated 2026-12-05',
  );
  await expect(
    page.getByRole('heading', { level: 2, name: 'The method' }),
  ).toBeVisible();
});

test('now copy keeps the house voice', async ({ page }) => {
  await page.goto('/now');
  const text = await page.getByTestId('content-column').innerText();
  expect(text).not.toMatch(/—/);
  expect(text).not.toMatch(/\byou(r)?\b/i);
  expect(text).not.toMatch(/\bwe\b/i);
});

test('now page fits at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/now');
  await expect(page.getByTestId('content-column')).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    ),
  ).toBeLessThanOrEqual(1);
  const bar = page.getByTestId('status-bar');
  const { clientHeight, scrollHeight } = await bar.evaluate((el) => ({
    clientHeight: el.clientHeight,
    scrollHeight: el.scrollHeight,
  }));
  expect(scrollHeight).toBeLessThanOrEqual(clientHeight);
  await expect(bar.getByText('Workbench 39.106')).toBeHidden();
});

test('resume no longer carries the live snapshot', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#resume-currently')).toHaveCount(0);
  await expect(
    page.getByRole('heading', { level: 2, name: /up to lately/i }),
  ).toHaveCount(0);
});
