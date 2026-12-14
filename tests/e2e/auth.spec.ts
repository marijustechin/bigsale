import { expect, test } from '@playwright/test';
import { ADMIN_EMAIL, ADMIN_PASSWORD, login } from './helpers';

test('neprisijungęs /admin nukreipiamas į prisijungimą su returnUrl', async ({ page }) => {
  await page.goto('/admin');

  await expect(page).toHaveURL(/\/admin\/login\?returnUrl=%2Fadmin$/);
  await expect(page.getByRole('heading', { name: 'Prisijungti' })).toBeVisible();
});

test('prisijungia, mato administravimą ir atsijungia', async ({ page }) => {
  await login(page);

  await expect(page.getByRole('heading', { name: 'BigSale administravimas' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Pridėti prekę' }).first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Naujausios prekės' })).toBeVisible();

  await page.getByRole('button', { name: 'Atsijungti' }).click();
  await expect(page).toHaveURL(/\/admin\/login/);

  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin\/login/);
});

test('neteisingi prisijungimo duomenys rodomi tekstu', async ({ page }) => {
  await page.goto('/admin/login');
  await page.getByLabel('El. paštas').fill(ADMIN_EMAIL);
  await page.getByLabel('Slaptažodis').fill('neteisingas-slaptazodis-123');
  await page.getByRole('button', { name: 'Prisijungti' }).click();

  await expect(page.locator('form [role="alert"]')).toContainText(
    'Neteisingas el. paštas arba slaptažodis.',
  );
  await expect(page).toHaveURL(/\/admin\/login/);
});

test('prisijungimas saugo sesiją ir grįžta į returnUrl', async ({ page }) => {
  await page.goto('/admin/items/new');
  await expect(page).toHaveURL(/\/admin\/login\?returnUrl=%2Fadmin%2Fitems%2Fnew/);

  await page.getByLabel('El. paštas').fill(ADMIN_EMAIL);
  await page.getByLabel('Slaptažodis').fill(ADMIN_PASSWORD);
  await page.getByRole('button', { name: 'Prisijungti' }).click();

  await expect(page).toHaveURL(/\/admin\/items\/new$/);
  await expect(page.getByRole('heading', { name: 'Nauja prekė' })).toBeVisible();
});
