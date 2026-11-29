import {test, expect} from '@playwright/test';

const video = page => page.locator('#assurance-animation');

test('the visible 3D loop plays, pauses and resumes from the same position', async ({page}) => {
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/');
  await video(page).scrollIntoViewIfNeeded();
  await expect.poll(() => video(page).evaluate(v => v.currentTime)).toBeGreaterThan(0.2);
  await page.getByRole('button', {name:'Pause animation', exact:true}).click();
  const pausedTime = await video(page).evaluate(v => v.currentTime);
  await page.waitForTimeout(250);
  expect(await video(page).evaluate(v => v.paused)).toBe(true);
  expect(await video(page).evaluate(v => v.currentTime)).toBeCloseTo(pausedTime, 2);
  await page.getByRole('button', {name:'Play animation', exact:true}).click();
  await expect.poll(() => video(page).evaluate(v => v.currentTime)).toBeGreaterThan(pausedTime + 0.15);
  await page.locator('.footer').scrollIntoViewIfNeeded();
  await expect.poll(() => video(page).evaluate(v => v.paused)).toBe(true);
});

test('reduced motion shows the poster until playback is explicitly requested', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  await video(page).scrollIntoViewIfNeeded();
  expect(await video(page).evaluate(v => v.paused && v.currentTime === 0)).toBe(true);
  await expect(video(page)).toHaveAttribute('poster', '/assets/animation/assurance-flow.webp');
  await page.getByRole('button', {name:'Play animation', exact:true}).click();
  await expect.poll(() => video(page).evaluate(v => v.currentTime)).toBeGreaterThan(0.15);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect.poll(() => video(page).evaluate(v => v.paused)).toBe(true);
});

test('native playback controls are available without JavaScript', async ({browser}) => {
  const context = await browser.newContext({javaScriptEnabled:false});
  const page = await context.newPage();
  await page.goto('/');
  await expect(video(page)).toHaveAttribute('controls', '');
  await expect(video(page)).toHaveAttribute('playsinline', '');
  await expect(page.locator('#animation-toggle')).toBeHidden();
  await context.close();
});

test('media failure keeps the poster and reports an unavailable animation', async ({page}) => {
  await page.route('**/assurance-flow.{mp4,webm}', route => route.abort());
  await page.goto('/');
  await video(page).scrollIntoViewIfNeeded();
  // The source element reports network failures before HTMLMediaElement does.
  await expect(page.locator('#animation-status')).toContainText('Animation unavailable');
  await expect(page.locator('#animation-toggle')).toBeHidden();
});
