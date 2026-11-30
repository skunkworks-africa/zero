import {test, expect} from '@playwright/test';

test('the animated wordmark advances, pauses and resumes', async ({page}) => {
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/');
  const logo = page.getByRole('link', {name:'ZERO by Skunkworks home'});
  const ring = logo.locator('.wordmark-ring');
  await expect(page.locator('html')).toHaveClass(/wordmark-ready/);
  const before = await logo.screenshot();
  await page.waitForTimeout(700);
  const after = await logo.screenshot();
  expect(before.equals(after)).toBe(false);

  await page.getByRole('button', {name:'Pause logo animation'}).click();
  const position = await ring.evaluate(element => getComputedStyle(element).backgroundPosition);
  await page.waitForTimeout(350);
  expect(await ring.evaluate(element => getComputedStyle(element).backgroundPosition)).toBe(position);
  await page.getByRole('button', {name:'Play logo animation'}).click();
  await expect.poll(() => ring.evaluate(element => getComputedStyle(element).backgroundPosition)).not.toBe(position);
});

test('reduced motion presents a still logo and allows an explicit choice to play', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/services/');
  const ring = page.locator('.brand .wordmark-ring');
  await expect(page.locator('html')).toHaveClass(/wordmark-ready/);
  const position = await ring.evaluate(element => getComputedStyle(element).backgroundPosition);
  await page.waitForTimeout(350);
  expect(await ring.evaluate(element => getComputedStyle(element).backgroundPosition)).toBe(position);
  await page.getByRole('button', {name:'Play logo animation'}).click();
  await expect.poll(() => ring.evaluate(element => getComputedStyle(element).backgroundPosition)).not.toBe(position);
});

test('the wordmark retains a readable O without JavaScript', async ({browser}) => {
  const context = await browser.newContext({javaScriptEnabled:false});
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.getByRole('link', {name:'ZERO by Skunkworks home'}).locator('.wordmark-fallback')).toBeVisible();
  await expect(page.locator('#wordmark-motion-toggle')).toBeHidden();
  await context.close();
});

test('the mobile header keeps the logo, menu and theme control on one row', async ({page}) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height:844});
    await page.goto('/');
    const brand = await page.locator('.brand').boundingBox();
    const menu = await page.locator('#menu-toggle').boundingBox();
    const theme = await page.locator('#theme-toggle').boundingBox();
    expect(Math.abs((brand.y + brand.height / 2) - (menu.y + menu.height / 2))).toBeLessThan(2);
    expect(Math.abs((theme.y + theme.height / 2) - (menu.y + menu.height / 2))).toBeLessThan(2);
  }
});

test('the original letter remains readable if the image cannot load', async ({page}) => {
  await page.route('**/wordmark-ring.webp', route => route.abort());
  await page.goto('/');
  await expect(page.locator('.brand .wordmark-fallback')).toBeVisible();
  await expect(page.locator('#wordmark-motion-toggle')).toBeHidden();
});
