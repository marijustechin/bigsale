import { expect, test } from '@playwright/test';
import { login } from './helpers';

test('AI atmintis išsaugoma ir išlieka po perkrovimo', async ({ page }) => {
  await login(page);
  await page.goto('/admin/settings');

  await expect(page.getByRole('heading', { name: 'Nustatymai' })).toBeVisible();
  const field = page.getByLabel('AI atmintis');
  await expect(field).toBeVisible();

  const memory = 'Visada nurodyk medžiagą, jei ji matoma etiketėje.';
  await field.fill(memory);
  await page.getByRole('button', { name: 'Išsaugoti' }).click();
  await expect(page.getByRole('status')).toContainText('Išsaugota');

  await page.reload();
  await expect(page.getByLabel('AI atmintis')).toHaveValue(memory);
});
