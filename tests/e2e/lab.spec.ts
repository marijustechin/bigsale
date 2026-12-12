import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { PrismaClient } from '@bigsale/db';
import { fixture, login } from './helpers';

const databaseUrl = process.env.TEST_DATABASE_URL;
if (!databaseUrl) {
  throw new Error('TEST_DATABASE_URL is required for E2E tests');
}

const prisma = new PrismaClient({ datasourceUrl: databaseUrl });

test.afterAll(async () => {
  await prisma.$disconnect();
});

async function expectNoHorizontalScroll(page: Page): Promise<void> {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
}

async function expectNoBlockingA11y(page: Page): Promise<void> {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  const blocking = results.violations.filter(
    (violation) => violation.impact === 'serious' || violation.impact === 'critical',
  );
  expect(
    blocking.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      nodes: violation.nodes.length,
    })),
  ).toEqual([]);
}

async function createReadyItem(page: Page): Promise<string> {
  const origin = new URL(page.url()).origin;
  const response = await page.request.post(`${origin}/api/admin/items`, {
    headers: { origin, 'Idempotency-Key': randomUUID() },
    multipart: {
      barcode: '4770123456789',
      condition: 'good',
      physicalCheck: 'Veikia, įbrėžimų nėra',
      costCents: '350',
      photos: {
        name: 'photo-1.jpg',
        mimeType: 'image/jpeg',
        buffer: readFileSync(fixture('photo-1.jpg')),
      },
    },
  });
  expect(response.status()).toBe(201);
  const body = (await response.json()) as { id: string };

  await page.goto(`/admin/items/${body.id}`);
  await expect(page.getByText('AI dar neapdorota', { exact: false })).toBeVisible({
    timeout: 20_000,
  });
  return body.id;
}

async function createAiItem(page: Page, intakeItemId: string): Promise<string> {
  await page.goto('/admin/lab');
  await expect(page.getByRole('heading', { name: 'AI apdorojimas' })).toBeVisible();

  await page.locator('#lab-intake').selectOption(intakeItemId);
  await page.getByRole('button', { name: 'Pridėti į AI apdorojimą' }).click();

  await page.waitForURL('**/admin/lab/items/**');
  return new URL(page.url()).pathname.split('/').pop() ?? '';
}

test('AI apdorojimas: vienas mygtukas → prekės kortelė → priėmimas', async ({ page }) => {
  test.setTimeout(120_000);
  await login(page);
  const intakeItemId = await createReadyItem(page);

  await page.goto('/admin/account');
  await page.getByRole('link', { name: 'Atidaryti AI apdorojimą' }).click();
  await page.waitForURL('**/admin/lab');

  const expItemId = await createAiItem(page, intakeItemId);
  expect(expItemId).not.toBe('');

  // Etalonas ir A/B/C nebe vartai: paleidimas veikia iš karto.
  await expect(page.getByText('Nepaleista')).toBeVisible();
  await expect(page.getByText('Rezultato dar nėra – paleiskite AI.')).toBeVisible();

  await page.getByRole('button', { name: 'Paleisti AI' }).click();
  await expect(page.getByText('MOCK – ne produkcijos rezultatas')).toBeVisible({
    timeout: 25_000,
  });
  await expect(page.getByRole('heading', { name: /MOCK model/ })).toBeVisible();
  await expect(page.getByText('Kaštas').first()).toBeVisible();

  await page.getByRole('button', { name: 'Priimti', exact: true }).click();
  await expect(page.getByText('Rezultatas priimtas.')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText('Priimta', { exact: true }).first()).toBeVisible();

  const stored = await prisma.experimentRun.findMany({ where: { expItemId } });
  expect(stored).toHaveLength(1);
  const [run] = stored;
  expect(run?.status).toBe('succeeded');
  expect(run?.mode).toBe('C');
  expect(run?.searchCalls).toBe(0);
  expect(run?.costMicroUsd).toBe(0);
  expect(run?.acceptedAt).not.toBeNull();
  expect(run?.costReservedMicroUsd).toBeNull();
  expect(JSON.stringify(run?.inputSnapshot)).not.toContain('Bosch');

  await expectNoHorizontalScroll(page);
  await expectNoBlockingA11y(page);
});

test('laisva pastaba išsaugoma ir matoma istorijoje', async ({ page }) => {
  test.setTimeout(120_000);
  await login(page);
  const intakeItemId = await createReadyItem(page);
  const expItemId = await createAiItem(page, intakeItemId);

  await page.getByRole('button', { name: 'Paleisti AI' }).click();
  await expect(page.getByText('MOCK – ne produkcijos rezultatas')).toBeVisible({
    timeout: 25_000,
  });

  await page.getByLabel('Pastaba (neprivaloma)').fill('Kaina per maža');
  await page.getByRole('button', { name: 'Išsaugoti pastabą' }).click();
  await expect(page.getByText('Pastaba išsaugota.')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText('Pastaba: Kaina per maža')).toBeVisible();

  const stored = await prisma.experimentRun.findMany({ where: { expItemId } });
  expect(stored[0]?.feedback).toBe('Kaina per maža');
  expect(stored[0]?.acceptedAt).toBeNull();
});

test('etalonas lieka kaip neprivaloma priemonė', async ({ page }) => {
  test.setTimeout(120_000);
  await login(page);
  const intakeItemId = await createReadyItem(page);
  const expItemId = await createAiItem(page, intakeItemId);

  await page.getByText('Etalonas (neprivaloma priemonė)').click();
  await page.getByLabel('Modelis').fill('Bosch TKA 3');
  await page.getByRole('button', { name: 'Išsaugoti etaloną' }).click();
  await expect(page.getByText('Etalonas išsaugotas.', { exact: false })).toBeVisible();

  page.on('dialog', (dialog) => void dialog.accept());
  await page.getByRole('button', { name: 'Užrakinti etaloną' }).click();
  await expect(page.getByText(/Nuo to laiko nekeičiamas/)).toBeVisible({ timeout: 15_000 });

  await page.getByRole('button', { name: 'Paleisti AI' }).click();
  await expect(page.getByText('MOCK – ne produkcijos rezultatas')).toBeVisible({
    timeout: 25_000,
  });
  await expect(page.getByText('Palyginimas su etalonu')).toBeVisible();
  await expect(page.getByText('Etalonas: Bosch TKA 3')).toBeVisible();

  const stored = await prisma.experimentRun.findMany({ where: { expItemId } });
  expect(stored).toHaveLength(1);
  expect(JSON.stringify(stored[0]?.inputSnapshot)).not.toContain('Bosch');
});

test('kasdienis intake neįgavo AI apdorojimo laukų', async ({ page }) => {
  await login(page);
  await page.goto('/admin/items/new');
  await expect(page.getByRole('heading', { name: 'Nauja prekė' })).toBeVisible();
  await expect(page.getByText('Etalonas')).toHaveCount(0);
  await expect(page.getByText('AI apdorojimas')).toHaveCount(0);
  await expect(page.getByRole('link', { name: /apdorojim/i })).toHaveCount(0);
  await expectNoBlockingA11y(page);
});

test('AI apdorojimas pasiekiamas tik iš Mano paskyros, ne pagrindinės navigacijos', async ({
  page,
}) => {
  await login(page);
  const nav = page.getByRole('navigation', { name: 'Administravimo navigacija' });
  await expect(nav.getByRole('link', { name: /apdorojim/i })).toHaveCount(0);
  await expect(page.getByRole('link', { name: /apdorojim/i })).toHaveCount(0);

  await page.goto('/admin/account');
  await expect(page.getByRole('link', { name: 'Atidaryti AI apdorojimą' })).toBeVisible();
});

test.describe('390 px mobilus', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('AI apdorojimo sąrašas ir prekė be horizontalaus scroll', async ({ page }) => {
    await login(page);
    const intakeItemId = await createReadyItem(page);
    const expItemId = await createAiItem(page, intakeItemId);

    await expectNoHorizontalScroll(page);
    await expectNoBlockingA11y(page);

    await page.goto('/admin/lab');
    await expect(page.getByRole('heading', { name: 'AI apdorojimas' })).toBeVisible();
    await expectNoHorizontalScroll(page);
    await expectNoBlockingA11y(page);

    await page.goto(`/admin/lab/items/${expItemId}`);
    await expect(page.getByRole('heading', { name: 'AI apdorojimas' })).toBeVisible();
    await expectNoHorizontalScroll(page);
  });
});
