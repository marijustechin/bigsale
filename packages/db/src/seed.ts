import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  await prisma.appMeta.upsert({
    where: { key: 'schema_version' },
    create: { key: 'schema_version', value: '1' },
    update: { value: '1' },
  });
  console.log('Seed baigtas: app_meta.schema_version=1');
}

main()
  .catch((error: unknown) => {
    console.error('Seed nepavyko:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
