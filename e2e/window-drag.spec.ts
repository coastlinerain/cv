import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const settle = (page: Page) =>
  page.getByTestId('window').evaluate((el) =>
    Promise.all(
      el.getAnimations().map((animation) => animation.finished.catch(() => {})),
    ),
  );

/**
 * The window's entrance animation leaves a computed matrix, so presence of a
 * transform proves nothing. Read the matrix translation instead.
 */
const translateOf = (page: Page) =>
  page.getByTestId('window').evaluate((el) => {
    const transform = getComputedStyle(el).transform;
    if (!transform || transform === 'none') return { x: 0, y: 0 };
    const matrix = new DOMMatrixReadOnly(transform);
    return { x: matrix.m41, y: matrix.m42 };
  });

/** Width of the window that is actually inside the clipping screen. */
const visibleWidth = async (page: Page) => {
  const win = (await page.getByTestId('window').boundingBox())!;
  const screen = (await page.locator('.screen').boundingBox())!;
  return (
    Math.min(win.x + win.width, screen.x + screen.width) -
    Math.max(win.x, screen.x)
  );
};

test('dragging the titlebar moves the window', async ({ page }) => {
  await page.goto('/');
  await settle(page);
  const win = page.getByTestId('window');
  const bar = win.locator('.titlebar');
  const b = (await bar.boundingBox())!;

  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2 + 120, b.y + b.height / 2 + 80, {
    steps: 6,
  });
  await page.mouse.up();

  const moved = await translateOf(page);
  expect(moved.x).toBeGreaterThan(100);
  expect(moved.y).toBeGreaterThan(60);
});

test('double-clicking the titlebar snaps the window back', async ({ page }) => {
  await page.goto('/');
  await settle(page);
  const win = page.getByTestId('window');
  const bar = win.locator('.titlebar');
  const before = (await win.boundingBox())!;
  const b = (await bar.boundingBox())!;

  await page.mouse.move(b.x + 40, b.y + 16);
  await page.mouse.down();
  await page.mouse.move(b.x + 240, b.y + 160, { steps: 6 });
  await page.mouse.up();

  // The reset only means something if the drag moved the window first.
  expect((await translateOf(page)).x).toBeGreaterThan(50);

  await bar.dblclick();

  const after = (await win.boundingBox())!;
  expect(await translateOf(page)).toEqual({ x: 0, y: 0 });
  expect(Math.abs(after.x - before.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(after.y - before.y)).toBeLessThanOrEqual(1);
});

test('the titlebar cannot be dragged off-screen', async ({ page }) => {
  await page.goto('/');
  await settle(page);
  const win = page.getByTestId('window');
  const bar = win.locator('.titlebar');
  const b = (await bar.boundingBox())!;

  await page.mouse.move(b.x + 40, b.y + 16);
  await page.mouse.down();
  await page.mouse.move(5000, -5000, { steps: 8 });
  await page.mouse.up();

  const moved = await translateOf(page);
  expect(moved.x).toBeGreaterThan(0);
  expect(moved.y).toBeLessThan(0);

  const after = (await win.boundingBox())!;
  expect(await visibleWidth(page)).toBeGreaterThanOrEqual(160);
  expect(after.y).toBeGreaterThanOrEqual(32);
});

test('a wide viewport cannot hide the window past the clip edge', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/');
  await settle(page);
  const win = page.getByTestId('window');
  const bar = win.locator('.titlebar');

  // Drag right, then grab the remaining sliver and drag again. With a
  // viewport-based clamp the window would end past the 1200px screen clip.
  for (let i = 0; i < 2; i += 1) {
    const b = (await bar.boundingBox())!;
    await page.mouse.move(b.x + 20, b.y + 16);
    await page.mouse.down();
    await page.mouse.move(4000, b.y + 16, { steps: 6 });
    await page.mouse.up();
  }

  expect(await visibleWidth(page)).toBeGreaterThanOrEqual(160);
});

test('a drag does not scroll the page sideways', async ({ page }) => {
  await page.goto('/');
  await settle(page);
  const bar = page.getByTestId('window').locator('.titlebar');
  const b = (await bar.boundingBox())!;

  await page.mouse.move(b.x + 40, b.y + 16);
  await page.mouse.down();
  await page.mouse.move(4000, 300, { steps: 8 });
  await page.mouse.up();

  expect((await translateOf(page)).x).toBeGreaterThan(0);
  await page.evaluate(() => window.scrollTo(9999, 0));
  expect(await page.evaluate(() => window.scrollX)).toBe(0);
});

test('below 900px the window does not move', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 900 });
  await page.goto('/');
  await settle(page);
  const win = page.getByTestId('window');
  const bar = win.locator('.titlebar');
  const before = (await win.boundingBox())!;
  const b = (await bar.boundingBox())!;

  await page.mouse.move(b.x + 40, b.y + 16);
  await page.mouse.down();
  await page.mouse.move(b.x + 160, b.y + 96, { steps: 6 });
  await page.mouse.up();

  expect(await translateOf(page)).toEqual({ x: 0, y: 0 });
  const after = (await win.boundingBox())!;
  expect(Math.abs(after.x - before.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(after.y - before.y)).toBeLessThanOrEqual(1);
});

test('print ignores the dragged position', async ({ page }) => {
  await page.goto('/');
  await settle(page);
  const bar = page.getByTestId('window').locator('.titlebar');
  const b = (await bar.boundingBox())!;

  await page.mouse.move(b.x + 40, b.y + 16);
  await page.mouse.down();
  await page.mouse.move(b.x + 200, b.y + 120, { steps: 6 });
  await page.mouse.up();

  expect((await translateOf(page)).x).toBeGreaterThan(50);

  await page.emulateMedia({ media: 'print' });
  await expect
    .poll(() =>
      page
        .getByTestId('window')
        .evaluate((el) => getComputedStyle(el).transform),
    )
    .toBe('none');
});

test('resizing resets a dragged window', async ({ page }) => {
  await page.goto('/');
  await settle(page);
  const bar = page.getByTestId('window').locator('.titlebar');
  const b = (await bar.boundingBox())!;

  await page.mouse.move(b.x + 40, b.y + 16);
  await page.mouse.down();
  await page.mouse.move(b.x + 200, b.y + 120, { steps: 6 });
  await page.mouse.up();
  expect((await translateOf(page)).x).toBeGreaterThan(50);

  await page.setViewportSize({ width: 1100, height: 900 });
  await expect.poll(() => translateOf(page)).toEqual({ x: 0, y: 0 });
});

test('a lost pointer capture ends the drag', async ({ page }) => {
  await page.goto('/');
  await settle(page);
  const win = page.getByTestId('window');
  const bar = win.locator('.titlebar');
  const b = (await bar.boundingBox())!;

  await page.mouse.move(b.x + 40, b.y + 16);
  await page.mouse.down();
  await page.mouse.move(b.x + 120, b.y + 80, { steps: 4 });

  const moved = await translateOf(page);
  expect(moved.x).toBeGreaterThan(50);

  await bar.dispatchEvent('lostpointercapture', { pointerId: 1 });
  await bar.dispatchEvent('pointermove', {
    pointerId: 1,
    clientX: b.x + 420,
    clientY: b.y + 300,
    buttons: 1,
  });

  expect(await translateOf(page)).toEqual(moved);
  await page.mouse.up();
});
