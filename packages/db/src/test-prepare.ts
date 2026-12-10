import { spawnSync } from 'node:child_process';
import { PrismaClient } from '@prisma/client';

/**
 * Creates the dedicated test database (if missing) and applies migrations.
 * Refuses URLs that do not point at a `*_test` database so a typo cannot
 * migrate or reset the development database.
 */
async function main(): Promise<void> {
  const testUrl = process.env.TEST_DATABASE_URL;
  if (!testUrl) {
    throw new Error(
      'TEST_DATABASE_URL yra privalomas. Pavyzdys: postgresql://bigsale:bigsale@localhost:5435/bigsale_test',
    );
  }

  const parsed = new URL(testUrl);
  const databaseName = decodeURIComponent(parsed.pathname.replace(/^\//, ''));
  if (!databaseName.endsWith('_test')) {
    throw new Error('TEST_DATABASE_URL turi rodyti į *_test duomenų bazę');
  }
  if (!/^[a-zA-Z0-9_]+$/.test(databaseName)) {
    throw new Error('TEST_DATABASE_URL duomenų bazės pavadinimas turi būti saugus');
  }

  const adminUrl = new URL(testUrl);
  adminUrl.pathname = '/postgres';

  const admin = new PrismaClient({ datasourceUrl: adminUrl.toString() });
  try {
    await admin.$executeRawUnsafe(`CREATE DATABASE "${databaseName}"`);
    console.log(`Testinė DB sukurta: ${databaseName}`);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    if (!/already exists/i.test(message)) {
      throw error;
    }
    console.log(`Testinė DB jau yra: ${databaseName}`);
  } finally {
    await admin.$disconnect();
  }

  const result = spawnSync(
    process.execPath,
    ['./node_modules/prisma/build/index.js', 'migrate', 'deploy'],
    {
      stdio: 'inherit',
      env: { ...process.env, DATABASE_URL: testUrl },
      cwd: process.cwd(),
    },
  );

  if (result.status !== 0) {
    throw new Error(`Migracijos testinei DB nepavyko (exit ${result.status ?? 'null'})`);
  }
}

main().catch((error: unknown) => {
  console.error('Testinės DB paruošimas nepavyko:', error);
  process.exitCode = 1;
});
