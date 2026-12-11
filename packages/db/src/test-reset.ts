import { PrismaClient } from '@prisma/client';

/** Empties all application tables in the dedicated test database. */
async function main(): Promise<void> {
  const testUrl = process.env.TEST_DATABASE_URL;
  if (!testUrl) {
    throw new Error('TEST_DATABASE_URL yra privalomas');
  }
  const databaseName = decodeURIComponent(new URL(testUrl).pathname.replace(/^\//, ''));
  if (!databaseName.endsWith('_test')) {
    throw new Error('TEST_DATABASE_URL turi rodyti į *_test duomenų bazę');
  }

  const prisma = new PrismaClient({ datasourceUrl: testUrl });
  try {
    await prisma.$executeRawUnsafe(
      'TRUNCATE TABLE "products", "exp_evaluations", "exp_runs", "exp_ground_truth", "exp_items", "audit_log", "admin_sessions", "intake_photos", "intake_items", "admin_users" RESTART IDENTITY CASCADE',
    );
    console.log(`Testinė DB išvalyta: ${databaseName}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error('Testinės DB išvalymas nepavyko:', error);
  process.exitCode = 1;
});
