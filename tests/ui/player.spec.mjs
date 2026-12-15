import { expect, test } from '@playwright/test';

test('opening the player preserves button size and hands keyboard focus to the frame', async ({ page }) => {
  const api = Promise.withResolvers();
  await page.route('https://w.soundcloud.com/player/api.js', (route) => api.resolve(route));
  await page.route('https://w.soundcloud.com/player/?url=*', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<button>Pause</button>' }),
  );
  await page.goto('/projects/');
  const button = page.locator('#load-featured-player');
  await button.focus();
  const size = () => button.evaluate((element) => [element.offsetWidth, element.offsetHeight]);
  await expect(button).toHaveAccessibleName('Play latest track');
  const initial = await size();
  await page.keyboard.press('Enter');
  const request = await api.promise;
  expect.soft(await button.evaluate((element) => element.matches(':focus-visible'))).toBe(true);
  expect.soft(await size()).toEqual(initial);
  await expect(button).toHaveAccessibleName('Loading…');
  await request.abort();
  const frame = page.locator('#featured-player-embed iframe');
  await expect(frame).toBeVisible();
  expect.soft(await size()).toEqual(initial);
  await expect(frame).toBeFocused();
  await expect(button).toHaveAccessibleName('Player loaded');
});
