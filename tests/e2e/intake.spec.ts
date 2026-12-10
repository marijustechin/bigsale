import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { PrismaClient } from '@bigsale/db';
import { fixture, login, openNewItem } from './helpers';

const databaseUrl = process.env.TEST_DATABASE_URL;
if (!databaseUrl) {
  throw new Error('TEST_DATABASE_URL is required for E2E tests');
}

const prisma = new PrismaClient({ datasourceUrl: databaseUrl });

test.afterAll(async () => {
  await prisma.$disconnect();
});

function sha256(buffer: Buffer): string {
  return createHash('sha256').update(buffer).digest('hex');
}

async function expectNoHorizontalScroll(page: Page): Promise<void> {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
}

test('įkelia dvi nuotraukas, perrikiuoja, įrašo papildomus laukus ir tęsia su kita preke', async ({
  page,
}) => {
  const photo1 = readFileSync(fixture('photo-1.jpg'));
  const photo2 = readFileSync(fixture('photo-2.jpg'));

  await login(page);
  await openNewItem(page);

  await page.locator('input[type="file"][multiple]').setInputFiles([
    fixture('photo-1.jpg'),
    fixture('photo-2.jpg'),
  ]);

  await expect(page.getByText('Nuotrauka 1', { exact: true })).toBeVisible();
  await expect(page.getByText('Nuotrauka 2', { exact: true })).toBeVisible();
  await expect(page.getByText('Pagrindinė', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Žemyn: nuotrauka 1' }).click();

  await page.getByText('Papildoma informacija (neprivaloma)').click();
  await page.getByLabel('Barkodas').fill('4770123456789');
  await page.getByLabel('Būklė').selectOption('good');
  await page.getByLabel('Fizinio patikrinimo pastaba').fill('Įbrėžimas ant dangčio');
  await page.getByLabel('Savikaina, EUR').fill('12,50');

  const responsePromise = page.waitForResponse(
    (response) =>
      response.url().includes('/api/admin/items') &&
      response.request().method() === 'POST',
  );
  await page.getByRole('button', { name: 'Įkelti ir pridėti kitą' }).click();
  const response = await responsePromise;
  expect(response.status()).toBe(201);
  const created = (await response.json()) as { id: string; photos: { id: string }[] };
  expect(created.photos).toHaveLength(2);

  await expect(page.getByText(/Prekė įkelta/)).toBeVisible();
  await expect(page.getByText('Nuotrauka 1', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Fotografuoti' })).toBeFocused();

  const stored = await prisma.intakeItem.findUniqueOrThrow({
    where: { id: created.id },
    include: { photos: { orderBy: { sortOrder: 'asc' } } },
  });
  expect(stored.barcode).toBe('4770123456789');
  expect(stored.condition).toBe('good');
  expect(stored.physicalCheck).toBe('Įbrėžimas ant dangčio');
  expect(stored.costCents).toBe(1250);
  expect(stored.photos.map((photo) => photo.sortOrder)).toEqual([0, 1]);
  expect(stored.photos[0]?.checksumSha256).toBe(sha256(photo2));
  expect(stored.photos[1]?.checksumSha256).toBe(sha256(photo1));

  await page.goto(`/admin/items/${created.id}`);
  await expect(page.getByText('Prekė paruošta.', { exact: false })).toBeVisible({
    timeout: 20_000,
  });
  await expect(page.getByAltText('Prekės nuotrauka 1')).toBeVisible();
  await expect(page.getByAltText('Prekės nuotrauka 2')).toBeVisible();
  await expect(page.getByText('12,50 €')).toBeVisible();
  await expectNoHorizontalScroll(page);
});

test('klaida rodoma tekstu, nuotraukos išlieka, pakartojimas veikia', async ({ page }) => {
  await login(page);
  await openNewItem(page);

  await page.locator('input[type="file"][multiple]').setInputFiles(fixture('not-an-image.jpg'));
  await page.getByRole('button', { name: 'Įkelti', exact: true }).click();

  await expect(page.locator('form [role="alert"]')).toContainText(/sugadintas/i);
  await expect(page.getByText('Nuotrauka 1', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Pašalinti: nuotrauka 1' }).click();
  await page.locator('input[type="file"][multiple]').setInputFiles(fixture('photo-1.jpg'));

  const responsePromise = page.waitForResponse(
    (response) =>
      response.url().includes('/api/admin/items') &&
      response.request().method() === 'POST',
  );
  await page.getByRole('button', { name: 'Įkelti', exact: true }).click();
  const response = await responsePromise;
  expect(response.status()).toBe(201);

  await page.waitForURL(/\/admin\/items\/[0-9a-f-]+$/);
  await expect(page.getByText('Prekė paruošta.', { exact: false })).toBeVisible({
    timeout: 20_000,
  });
  await expect(page.getByAltText('Prekės nuotrauka 1')).toBeVisible();
});

test('dubliuojanti nuotrauka atmetama ir prekė nesukuriama', async ({ page }) => {
  const photo = readFileSync(fixture('photo-1.jpg'));
  const before = await prisma.intakeItem.count();

  await login(page);
  await openNewItem(page);

  await page.locator('input[type="file"][multiple]').setInputFiles([
    { name: 'a.jpg', mimeType: 'image/jpeg', buffer: photo },
    { name: 'b.jpg', mimeType: 'image/jpeg', buffer: photo },
  ]);
  await page.getByRole('button', { name: 'Įkelti', exact: true }).click();

  await expect(page.locator('form [role="alert"]')).toContainText(/dukart/i);
  await expect(page.getByText('Nuotrauka 1', { exact: true })).toBeVisible();
  await expect(page.getByText('Nuotrauka 2', { exact: true })).toBeVisible();
  expect(await prisma.intakeItem.count()).toBe(before);
});

test('be nuotraukų įkėlimas sustabdomas su paaiškinimu', async ({ page }) => {
  await login(page);
  await openNewItem(page);

  await page.getByRole('button', { name: 'Įkelti', exact: true }).click();

  await expect(page.locator('form [role="alert"]')).toContainText(/bent vieną nuotrauką/i);
  await expect(page.getByRole('button', { name: 'Fotografuoti' })).toBeFocused();
});
