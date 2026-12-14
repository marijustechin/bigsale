import { sanitizeAdminReturnUrl } from '@bigsale/contracts';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getAdminSession } from '../../../lib/session';
import { LoginForm } from './login-form';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Prisijungimas',
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ returnUrl?: string | string[]; reason?: string | string[] }>;
}) {
  const session = await getAdminSession();
  if (session) {
    redirect('/admin');
  }

  const params = await searchParams;
  const rawReturnUrl = Array.isArray(params.returnUrl)
    ? params.returnUrl[0]
    : params.returnUrl;
  const returnUrl = sanitizeAdminReturnUrl(rawReturnUrl);
  const rawReason = Array.isArray(params.reason) ? params.reason[0] : params.reason;
  const notice =
    rawReason === 'session-expired'
      ? 'Sesija baigėsi. Prisijunkite iš naujo.'
      : null;

  return (
    <main id="turinys" className="mx-auto w-full max-w-lg px-4 py-8 sm:py-14">
      <section
        aria-labelledby="login-heading"
        className="rounded-2xl border border-ink/15 bg-white p-5 sm:p-8"
      >
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-pop-magenta">
          Administravimas
        </p>
        <h1 id="login-heading" className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
          Prisijungti
        </h1>
        <p className="mt-3 text-base text-ink/70">
          Prisijunkite, kad galėtumėte fotografuoti ir įkelti prekes.
        </p>
        <LoginForm returnUrl={returnUrl} notice={notice} />
      </section>
    </main>
  );
}
