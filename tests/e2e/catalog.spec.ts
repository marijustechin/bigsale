import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { PrismaClient } from '@bigsale/db';
import { AiRunOutputSchema, OPENAI_PROMPT_VERSION } from '@bigsale/contracts';
import { fixture, login } from './helpers';

const databaseUrl = process.env.TEST_DATABASE_URL;
if (!databaseUrl) {
  throw new Error('TEST_DATABASE_URL is required for E2E tests');
}

const prisma = new PrismaClient({ datasourceUrl: databaseUrl });

test.afterAll(async () => {
  await prisma.$disconnect();
});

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

async function createIntake(page: Page): Promise<string> {
  const origin = new URL(page.url()).origin;
  const response = await page.request.post(`${origin}/api/admin/items`, {
    headers: { origin, 'Idempotency-Key': randomUUID() },
    multipart: {
      condition: 'good',
      physicalCheck: 'Dydis 42. Turiu ir 42,5.',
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

async function seedSuccessfulRun(intakeItemId: string): Promise<void> {
  const intake = await prisma.intakeItem.findUniqueOrThrow({
    where: { id: intakeItemId },
    select: { createdBy: true },
  });
  const experiment = await prisma.experimentItem.create({
    data: {
      intakeItemId,
      category: 'Automatinis apdorojimas',
      createdBy: intake.createdBy,
    },
  });
  const output = AiRunOutputSchema.parse({
    isMock: false,
    title: 'Juodi ARNE laisvalaikio sportbačiai, 42 dydis',
    description:
      'Juodi suvarstomi ARNE sportbačiai su storu kreminės spalvos padu. Ant šviesios pado dalies ties priekiu matyti nežymių žymių.',
    category: 'Avalynė > Laisvalaikio sportbačiai',
    condition: 'Matoma pritvirtinta pakabinama etiketė. Pado apačios būklės iš nuotraukų įvertinti negalima.',
    identification: { model: null, manufacturer: 'ARNE', confidence: 'medium' },
    attributes: [
      { name: 'Prekės ženklas', value: 'ARNE', sourceUrl: null },
      { name: 'Dydis', value: '42', sourceUrl: null },
      { name: 'Spalva', value: 'Juoda su kreminės spalvos padu', sourceUrl: null },
    ],
    priceSuggestion: {
      amountCents: 6500,
      sourceUrl: 'https://arneclo.com/products/club-trainer-black-off-white',
    },
    safetyFlags: [],
    sources: [
      {
        url: 'https://arneclo.com/products/club-trainer-black-off-white',
        title: 'ARNE UK',
        quote: '£130.00',
      },
    ],
    missingInformation: [
      {
        field: 'condition',
        question: 'Ar batai buvo avėti lauke ir ar yra pado defektų?',
      },
    ],
    warnings: ['Vidinė kainodaros pastaba, kurios pirkėjas neturi matyti.'],
  });

  await prisma.experimentRun.create({
    data: {
      expItemId: experiment.id,
      mode: 'C',
      attempt: 1,
      status: 'succeeded',
      provider: 'openai',
      modelId: 'gpt-6.2-sol',
      promptVersion: OPENAI_PROMPT_VERSION,
      parameters: {},
      inputSnapshot: { mode: 'C', promptVersion: OPENAI_PROMPT_VERSION, photos: [] },
      output,
      finishedAt: new Date(),
      durationMs: 19083,
      costMicroUsd: 27579,
    },
  });
}

async function publishProduct(page: Page, intakeItemId: string): Promise<string> {
  const origin = new URL(page.url()).origin;
  const response = await page.request.post(`${origin}/api/admin/products`, {
    headers: { origin, 'content-type': 'application/json' },
    data: { intakeItemId },
  });
  expect(response.status()).toBe(201);
  const body = (await response.json()) as { id: string };
  return body.id;
}

test('nuo nuotraukos iki realios prekės parduotuvėje', async ({ page }) => {
  test.setTimeout(120_000);
  await login(page);
  const intakeItemId = await createIntake(page);
  await seedSuccessfulRun(intakeItemId);
  const productId = await publishProduct(page, intakeItemId);

  await page.goto('/admin');
  await expect(
    page.getByText('Juodi ARNE laisvalaikio sportbačiai', { exact: false }).first(),
  ).toBeVisible();
  await expect(page.getByText('Paskelbta').first()).toBeVisible();

  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: /Juodi ARNE laisvalaikio sportbačiai/ }),
  ).toBeVisible();
  await expect(page.getByText('65,00 €').first()).toBeVisible();
  await expectNoBlockingA11y(page);

  await page.goto(`/prekes/${productId}`);
  await expect(
    page.getByRole('heading', { name: 'Juodi ARNE laisvalaikio sportbačiai, 42 dydis' }),
  ).toBeVisible();
  await expect(page.getByText('Juoda su kreminės spalvos padu')).toBeVisible();
  await page.getByText('Būklė ir pastabos').click();
  await expect(page.getByText('Matoma pritvirtinta pakabinama etiketė')).toBeVisible();
  await expect(page.getByText('Vidinė kainodaros pastaba')).toHaveCount(0);
  await expect(page.getByText('arneclo.com')).toHaveCount(0);
  await expectNoBlockingA11y(page);

  // Administratorius pakeičia kainą ir pavadinimą.
  await page.goto(`/admin/products/${productId}`);
  await page.getByLabel('Pavadinimas').fill('ARNE Club Trainer sportbačiai, 42');
  await page.getByLabel('Kaina, EUR').fill('59,00');
  await page.getByRole('button', { name: 'Išsaugoti pakeitimus' }).click();
  await expect(page.getByText('Pakeitimai išsaugoti.')).toBeVisible();

  await page.goto(`/prekes/${productId}`);
  await expect(
    page.getByRole('heading', { name: 'ARNE Club Trainer sportbačiai, 42' }),
  ).toBeVisible();
  await expect(page.getByText('59,00 €')).toBeVisible();

  // Paslėpta prekė išnyksta iš vitrinos ir katalogo.
  await page.goto(`/admin/products/${productId}`);
  await page.getByRole('button', { name: 'Slėpti' }).click();
  await expect(page.getByText('Paslėpta').first()).toBeVisible({ timeout: 15_000 });
  await page.goto('/prekes');
  await expect(
    page.getByRole('heading', { name: 'ARNE Club Trainer sportbačiai, 42' }),
  ).toHaveCount(0);
  const hidden = await page.request.get(`/api/store/products/${productId}`);
  expect(hidden.status()).toBe(404);

  // Vėl paskelbta prekė grįžta.
  await page.goto(`/admin/products/${productId}`);
  await page.getByRole('button', { name: 'Paskelbti' }).click();
  await expect(page.getByText('Paskelbta').first()).toBeVisible({ timeout: 15_000 });
  await page.goto('/prekes');
  await expect(
    page.getByRole('heading', { name: 'ARNE Club Trainer sportbačiai, 42' }),
  ).toBeVisible();

  await page.goto('/admin/products');
  await expectNoBlockingA11y(page);
});
