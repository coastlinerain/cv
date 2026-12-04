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
