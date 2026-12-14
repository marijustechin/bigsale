import { expect, test } from '@playwright/test';
import { ADMIN_EMAIL, ADMIN_PASSWORD, login } from './helpers';

const NEW_PASSWORD = 'naujas-slaptazodis-2026';

test('rodo/slepia slaptažodžius, turi autocomplete ir tikrina įvestį', async ({ page }) => {
  await login(page);
  await page.goto('/admin/account');

  await expect(page.getByRole('heading', { name: 'Mano paskyra' })).toBeVisible();
  await expect(page.locator('main').getByText(ADMIN_EMAIL)).toBeVisible();

  const current = page.getByLabel('Dabartinis slaptažodis');
  const next = page.getByLabel('Naujas slaptažodis');
  const confirm = page.getByLabel('Pakartokite naują slaptažodį');

  await expect(current).toHaveAttribute('autocomplete', 'current-password');
  await expect(next).toHaveAttribute('autocomplete', 'new-password');
  await expect(confirm).toHaveAttribute('autocomplete', 'new-password');

  await next.fill('abcdefgh');
  await page.getByRole('button', { name: 'Rodyti naują slaptažodį' }).click();
  await expect(next).toHaveAttribute('type', 'text');
  await page.getByRole('button', { name: 'Slėpti naują slaptažodį' }).click();
  await expect(next).toHaveAttribute('type', 'password');

  await current.fill(ADMIN_PASSWORD);
  await next.fill('abcdefgh');
  await confirm.fill('abcdefgi');
  await page.getByRole('button', { name: 'Pakeisti slaptažodį' }).click();
  await expect(page.locator('form [role="alert"]')).toContainText(/nesutampa/i);

  await next.fill('1234567');
  await confirm.fill('1234567');
  await page.getByRole('button', { name: 'Pakeisti slaptažodį' }).click();
  await expect(page.locator('form [role="alert"]')).toContainText(/bent 8/i);

  await current.fill('neteisingas-dabartinis-123');
  await next.fill('abcdefgh');
  await confirm.fill('abcdefgh');
  await page.getByRole('button', { name: 'Pakeisti slaptažodį' }).click();
  await expect(page.locator('form [role="alert"]')).toContainText(/Neteisingas dabartinis/i);
});

test('pakeičia slaptažodį, atjungia kitą sesiją ir leidžia prisijungti iš naujo', async ({
  page,
  browser,
}) => {
  await login(page);

  const otherContext = await browser.newContext();
  const otherPage = await otherContext.newPage();
  await login(otherPage);

  await page.goto('/admin/account');
  await page.getByLabel('Dabartinis slaptažodis').fill(ADMIN_PASSWORD);
  await page.getByLabel('Naujas slaptažodis').fill(NEW_PASSWORD);
  await page.getByLabel('Pakartokite naują slaptažodį').fill(NEW_PASSWORD);
  await page.getByRole('button', { name: 'Pakeisti slaptažodį' }).click();

  await expect(page.locator('form [role="status"]')).toContainText('Slaptažodis pakeistas.');
  await expect(page.locator('form [role="status"]')).toContainText(
    /Atjungta kitų aktyvių sesijų: \d+/,
  );

  await otherPage.goto('/admin');
  await expect(otherPage).toHaveURL(/\/admin\/login/);
  await otherContext.close();

  await page.getByRole('button', { name: 'Atsijungti' }).click();
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.getByLabel('El. paštas').fill(ADMIN_EMAIL);
  await page.getByLabel('Slaptažodis').fill(NEW_PASSWORD);
  await page.getByRole('button', { name: 'Prisijungti' }).click();
  await expect(page).toHaveURL(/\/admin$/);

  // Restore the seeded password so the suite can be re-run without a reseed.
  await page.goto('/admin/account');
  await page.getByLabel('Dabartinis slaptažodis').fill(NEW_PASSWORD);
  await page.getByLabel('Naujas slaptažodis').fill(ADMIN_PASSWORD);
  await page.getByLabel('Pakartokite naują slaptažodį').fill(ADMIN_PASSWORD);
  await page.getByRole('button', { name: 'Pakeisti slaptažodį' }).click();
  await expect(page.locator('form [role="status"]')).toContainText('Slaptažodis pakeistas.');
});

test('pasibaigus sesijai slaptažodžio keitimas parodo priežastį', async ({ page }) => {
  await login(page);
  await page.goto('/admin/account');
  await page.context().clearCookies();

  await page.getByLabel('Dabartinis slaptažodis').fill(ADMIN_PASSWORD);
  await page.getByLabel('Naujas slaptažodis').fill(NEW_PASSWORD);
  await page.getByLabel('Pakartokite naują slaptažodį').fill(NEW_PASSWORD);
  await page.getByRole('button', { name: 'Pakeisti slaptažodį' }).click();

  await expect(page).toHaveURL(/\/admin\/login\?.*reason=session-expired/);
  await expect(page.getByRole('status')).toContainText('Sesija baigėsi. Prisijunkite iš naujo.');
});
