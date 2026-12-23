import { test, expect } from '@playwright/test';

test('application renders and resizes the canvas', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  const canvas = page.locator('.scene canvas');
  await expect(canvas).toHaveCount(1);
  const before = await canvas.evaluate(el => el.width);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => canvas.evaluate(el => el.width)).not.toBe(before);
  await page.getByRole('button', { name: 'Assemble next' }).click();
  await expect(page.locator('progress')).toHaveAttribute('value', '1');
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(page.locator('progress')).toHaveAttribute('value', '0');
  expect(errors).toEqual([]);
});

test('scene mounts, disposes twice safely, and remounts', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(async () => {
    const modulePath = '/src/engine/scene.ts';
    const { mountScene } = await import(/* @vite-ignore */ modulePath);
    const host = document.createElement('div');
    host.style.cssText = 'width:320px;height:240px';
    document.body.append(host);
    const first = mountScene(host, () => 0);
    const mounted = host.querySelectorAll('canvas').length;
    first(); first();
    const disposed = host.querySelectorAll('canvas').length;
    const second = mountScene(host, () => 0);
    const remounted = host.querySelectorAll('canvas').length;
    second();
    const final = host.querySelectorAll('canvas').length;
    host.remove();
    return { mounted, disposed, remounted, final };
  });
  expect(result).toEqual({ mounted: 1, disposed: 0, remounted: 1, final: 0 });
});
