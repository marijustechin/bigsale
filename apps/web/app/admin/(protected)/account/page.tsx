import type { Metadata } from 'next';
import { requireAdminSession } from '../../../../lib/session';
import { ChangePasswordForm } from './change-password-form';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Mano paskyra',
};

export default async function AccountPage() {
  const session = await requireAdminSession('/admin/account');

  return (
    <main id="turinys" className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-pop-magenta">
          Mano paskyra
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Mano paskyra</h1>
        <p className="mt-3 text-base text-ink/70">
          Prisijungęs kaip <strong>{session.email}</strong>.
        </p>
      </div>

      <section
        aria-labelledby="password-heading"
        className="rounded-2xl border border-ink/15 bg-white p-5 sm:p-6"
      >
        <h2 id="password-heading" className="text-xl font-black tracking-tight">
          Keisti slaptažodį
        </h2>
        <p className="mt-1 text-sm text-ink/70">
          Įveskite dabartinį slaptažodį ir pasirinkite naują. Pakeitus slaptažodį, kiti
          prisijungimai bus atjungti.
        </p>
        <ChangePasswordForm />
      </section>
    </main>
  );
}
