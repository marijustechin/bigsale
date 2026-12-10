import { PrismaClient } from '@prisma/client';
import { hashPassword, isWeakPassword } from '@bigsale/security';

/**
 * Creates or updates the single admin account. Refuses production runtimes,
 * weak passwords and missing credentials; no default password exists in code.
 */
async function main(): Promise<void> {
  if (process.env.APP_ENV === 'production' || process.env.NODE_ENV === 'production') {
    throw new Error('Admin seed draudžiamas produkcijoje');
  }

  const email = (process.env.SEED_ADMIN_EMAIL ?? '').trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD ?? '';

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('SEED_ADMIN_EMAIL yra privalomas ir turi būti teisingas el. paštas');
  }
  if (isWeakPassword(password)) {
    throw new Error('SEED_ADMIN_PASSWORD turi būti bent 12 simbolių ir ne silpnas');
  }

  const passwordHash = await hashPassword(password);
  const prisma = new PrismaClient();
  try {
    const admin = await prisma.adminUser.upsert({
      where: { email },
      create: { email, passwordHash },
      update: { passwordHash },
    });
    await prisma.adminSession.deleteMany({ where: { userId: admin.id } });
    console.log(`Admin seed baigtas: ${admin.email}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error('Admin seed nepavyko:', error);
  process.exitCode = 1;
});
