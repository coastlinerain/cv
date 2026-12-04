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
