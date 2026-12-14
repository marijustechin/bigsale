import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { fixture, login } from './helpers';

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

async function expectNoHorizontalScroll(page: Page): Promise<void> {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
}

async function createItemThroughApi(page: Page): Promise<string> {
  const origin = new URL(page.url()).origin;
  const response = await page.request.post(`${origin}/api/admin/items`, {
    headers: { origin, 'Idempotency-Key': randomUUID() },
    multipart: {
      barcode: 'A11Y-1',
      photos: {
        name: 'photo-1.jpg',
        mimeType: 'image/jpeg',
        buffer: readFileSync(fixture('photo-1.jpg')),
      },
    },
  });
  expect(response.status()).toBe(201);
  const body = (await response.json()) as { id: string };
  return body.id;
}

test('prisijungimo puslapis neturi serious/critical pažeidimų', async ({ page }) => {
  await page.goto('/admin/login');
  await expect(page.getByRole('heading', { name: 'Prisijungti' })).toBeVisible();
  await expectNoBlockingA11y(page);
});

test('administravimo suvestinė neturi serious/critical pažeidimų', async ({ page }) => {
  await login(page);
  await expect(page.getByRole('heading', { name: 'BigSale administravimas' })).toBeVisible();
  await expectNoBlockingA11y(page);
});

test('naujos prekės forma neturi serious/critical pažeidimų', async ({ page }) => {
  await login(page);
  await page.goto('/admin/items/new');
  await expect(page.getByRole('heading', { name: 'Nauja prekė' })).toBeVisible();
  await expectNoBlockingA11y(page);
});

test('mano paskyros puslapis neturi serious/critical pažeidimų', async ({ page }) => {
  await login(page);
  await page.goto('/admin/account');
  await expect(page.getByRole('heading', { name: 'Mano paskyra' })).toBeVisible();
  await expectNoBlockingA11y(page);
});

test('nustatymų puslapis neturi serious/critical pažeidimų', async ({ page }) => {
  await login(page);
  await page.goto('/admin/settings');
  await expect(page.getByRole('heading', { name: 'Nustatymai' })).toBeVisible();
  await expectNoBlockingA11y(page);
});

test('prekės detalė neturi serious/critical pažeidimų', async ({ page }) => {
  await login(page);
  const id = await createItemThroughApi(page);
  await page.goto(`/admin/items/${id}`);
  await expect(page.getByText('AI dar neapdorota', { exact: false })).toBeVisible({
    timeout: 20_000,
  });
  await expectNoBlockingA11y(page);
});

test.describe('390 px mobilus', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('nėra horizontalaus scroll ir visi taikiniai ≥ 44 px', async ({ page }) => {
    await page.goto('/admin/login');
    await expectNoHorizontalScroll(page);

    await login(page);
    await expectNoHorizontalScroll(page);

    await page.goto('/admin/items/new');
    await expectNoHorizontalScroll(page);

    await page.goto('/admin/account');
    await expectNoHorizontalScroll(page);

    const undersized = await page
      .locator('button:visible, a:visible, input:visible, select:visible, summary:visible, textarea:visible')
      .evaluateAll((elements) =>
        elements
          .filter((element) => {
            if (element.getRootNode() !== document) {
              return false;
            }
            if (element.classList.contains('sr-only')) {
              return false;
            }
            const rect = element.getBoundingClientRect();
            return rect.height > 0 && rect.height < 43.5;
          })
          .map((element) => ({
            tag: element.tagName,
            text: (element.textContent ?? '').trim().slice(0, 40),
            height: Math.round(element.getBoundingClientRect().height),
          })),
      );
    expect(undersized).toEqual([]);

    const id = await createItemThroughApi(page);
    await page.goto(`/admin/items/${id}`);
    await expect(page.getByText('AI dar neapdorota', { exact: false })).toBeVisible({
      timeout: 20_000,
    });
    await expectNoHorizontalScroll(page);
  });
});
