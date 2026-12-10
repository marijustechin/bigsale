import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('admin shell atsiveria ir rodo būseną', async ({ page }) => {
  const response = await page.goto('/admin');

  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole('heading', { name: 'BigSale administravimas' }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Pridėti prekę' })).toBeDisabled();
  await expect(page.getByText('Bus BS-003')).toBeVisible();
  await expect(page.getByRole('status')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Sistemos būsena' })).toBeVisible();
});

test('admin neturi serious ar critical prieinamumo pažeidimų', async ({ page }) => {
  await page.goto('/admin');

  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  const blocking = results.violations.filter(
    (violation) => violation.impact === 'serious' || violation.impact === 'critical',
  );

  expect(blocking).toEqual([]);
});

test('pagrindinis puslapis paaiškina pamato būseną', async ({ page }) => {
  const response = await page.goto('/');

  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { name: 'Sistema ruošiama' })).toBeVisible();
});
