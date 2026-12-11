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
  await expect(page.getByText('Prekė paruošta.', { exact: false })).toBeVisible({
    timeout: 20_000,
  });
  return body.id;
}

async function createExperiment(page: Page, intakeItemId: string, category: string): Promise<string> {
  await page.goto('/admin/lab');
  await expect(page.getByRole('heading', { name: 'BS-001 laboratorija' })).toBeVisible();

  await page.getByLabel('Prekė').selectOption(intakeItemId);
  await page.getByLabel('Kategorija').fill(category);
  await page.getByRole('button', { name: 'Sukurti eksperimentą' }).click();

  await page.waitForURL('**/admin/lab/items/**');
  await expect(page.getByRole('heading', { name: new RegExp(category) })).toBeVisible();
  return new URL(page.url()).pathname.split('/').pop() ?? '';
}

test('laboratorija: etalonas → užrakinimas → A/B/C → palyginimas → vertinimas', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await login(page);
  const intakeItemId = await createReadyItem(page);

  await page.goto('/admin/account');
  await page.getByRole('link', { name: 'Atidaryti laboratoriją' }).click();
  await page.waitForURL('**/admin/lab');

  const expItemId = await createExperiment(page, intakeItemId, 'virtuvės reikmenys');
  expect(expItemId).not.toBe('');

  await expect(page.getByText('Etalonas neužfiksuotas')).toBeVisible();

  await page.getByLabel('Modelis').fill('Bosch TKA 3');
  await page.getByLabel('Gamintojas').fill('Bosch');
  await page.getByPlaceholder('Pavadinimas').fill('Galia');
  await page.getByPlaceholder('Reikšmė').fill('1200 W');
  await page.getByLabel('Fizinė būklė').fill('Gera');
  await page.getByLabel('Orientacinė rinkos kaina, €').fill('12,50');
  await page.getByRole('button', { name: 'Išsaugoti etaloną' }).click();
  await expect(page.getByText('Etalonas išsaugotas.', { exact: false })).toBeVisible();

  page.on('dialog', (dialog) => void dialog.accept());
  await page.getByRole('button', { name: 'Užrakinti etaloną' }).click();
  await expect(page.getByText(/Nuo to laiko nekeičiamas/)).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('button', { name: 'Užrakinti etaloną' })).toHaveCount(0);
  await expect(page.getByText('12,50 €')).toBeVisible();

  await page.getByRole('button', { name: 'Paleisti visus tris' }).click();
  await expect(page.getByText('MOCK – ne produkcijos rezultatas')).toHaveCount(3, {
    timeout: 20_000,
  });
  await expect(page.getByText('Baigta')).toHaveCount(3);

  await expect(page.getByText('Etalonas: Bosch TKA 3')).toHaveCount(3);
  await expect(page.getByText(/AI \(mock\): MOCK model/).first()).toBeVisible();

  await page.getByRole('radio', { name: 'Reikia taisymo' }).first().check();
  await page.getByRole('checkbox', { name: 'Neteisingas modelis' }).first().check();
  await page.getByRole('button', { name: 'Išsaugoti vertinimą' }).first().click();
  await expect(page.getByText('Vertinimas išsaugotas.')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText(/Reikia taisymo/).first()).toBeVisible();

  const stored = await prisma.experimentRun.findMany({
    where: { expItemId },
    orderBy: { mode: 'asc' },
  });
  expect(stored).toHaveLength(3);
  expect(stored.every((run) => run.status === 'succeeded')).toBe(true);
  expect(stored.every((run) => run.searchCalls === 0)).toBe(true);
  expect(stored.every((run) => run.costMicroUsd === 0)).toBe(true);
  expect(JSON.stringify(stored.map((run) => run.inputSnapshot))).not.toContain('Bosch');
  expect(stored.map((run) => run.mode)).toEqual(['A', 'B', 'C']);

  const evaluation = await prisma.experimentEvaluation.findFirst({
    where: { run: { expItemId } },
  });
  expect(evaluation?.verdict).toBe('CORRECTION_REQUIRED');
  expect(evaluation?.criticalFactualErrors).toEqual(['wrong_model']);

  await expectNoHorizontalScroll(page);
  await expectNoBlockingA11y(page);
});

test('kasdienis intake neįgavo laboratorijos laukų', async ({ page }) => {
  await login(page);
  await page.goto('/admin/items/new');
  await expect(page.getByRole('heading', { name: 'Nauja prekė' })).toBeVisible();
  await expect(page.getByText('Etalonas')).toHaveCount(0);
  await expect(page.getByText('Laboratorija')).toHaveCount(0);
  await expect(page.getByRole('link', { name: /laborator/i })).toHaveCount(0);
  await expectNoBlockingA11y(page);
});

test('laboratorija pasiekiama tik iš Mano paskyros, ne pagrindinės navigacijos', async ({
  page,
}) => {
  await login(page);
  const nav = page.getByRole('navigation', { name: 'Administravimo navigacija' });
  await expect(nav.getByRole('link', { name: /laborator/i })).toHaveCount(0);
  await expect(page.getByRole('link', { name: /laborator/i })).toHaveCount(0);

  await page.goto('/admin/account');
  await expect(page.getByRole('link', { name: 'Atidaryti laboratoriją' })).toBeVisible();
});

test.describe('390 px mobilus', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('laboratorijos sąrašas ir eksperimentas be horizontalaus scroll', async ({ page }) => {
    await login(page);
    const intakeItemId = await createReadyItem(page);
    const expItemId = await createExperiment(page, intakeItemId, 'mobilus testas');

    await expectNoHorizontalScroll(page);
    await expectNoBlockingA11y(page);

    await page.goto('/admin/lab');
    await expect(page.getByRole('heading', { name: 'BS-001 laboratorija' })).toBeVisible();
    await expectNoHorizontalScroll(page);
    await expectNoBlockingA11y(page);

    await page.goto(`/admin/lab/items/${expItemId}`);
    await expect(page.getByRole('heading', { name: 'Etalonas' })).toBeVisible();
    await expectNoHorizontalScroll(page);
  });
});
