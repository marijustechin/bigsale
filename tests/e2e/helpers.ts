import { resolve } from 'node:path';
import type { Page } from '@playwright/test';

export const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL ?? 'admin@bigsale.local';
export const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? 'bigsale-demo-admin-2026';

export const FIXTURES = resolve(process.cwd(), 'tests', 'e2e', 'fixtures');

export function fixture(name: string): string {
  return resolve(FIXTURES, name);
}

export async function login(page: Page): Promise<void> {
  await page.goto('/admin/login');
  await page.getByLabel('El. paštas').fill(ADMIN_EMAIL);
  await page.getByLabel('Slaptažodis').fill(ADMIN_PASSWORD);
  await page.getByRole('button', { name: 'Prisijungti' }).click();
  await page.waitForURL('**/admin');
}

export async function openNewItem(page: Page): Promise<void> {
  await page.goto('/admin/items/new');
  await page.getByRole('heading', { name: 'Nauja prekė' }).waitFor();
}
