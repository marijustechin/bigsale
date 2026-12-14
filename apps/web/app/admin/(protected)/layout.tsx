import Link from 'next/link';
import type { ReactNode } from 'react';
import { LogoutButton } from '../../../components/logout-button';
import { requireAdminSession } from '../../../lib/session';

export default async function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  const session = await requireAdminSession('/admin');

  return (
    <div>
      <div className="border-b border-ink/15 bg-white/70">
        <nav
          aria-label="Administravimo navigacija"
          className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 sm:px-6"
        >
          <Link
            href="/admin"
            className="inline-flex min-h-11 items-center font-bold underline decoration-2 underline-offset-4"
          >
            Prekės
          </Link>
          <Link
            href="/admin/products"
            className="inline-flex min-h-11 items-center font-bold underline decoration-2 underline-offset-4"
          >
            Katalogas
          </Link>
          <Link
            href="/admin/items/new"
            className="inline-flex min-h-11 items-center font-bold underline decoration-2 underline-offset-4"
          >
            Pridėti prekę
          </Link>
          <Link
            href="/admin/settings"
            className="inline-flex min-h-11 items-center font-bold underline decoration-2 underline-offset-4"
          >
            Nustatymai
          </Link>
          <Link
            href="/admin/account"
            className="inline-flex min-h-11 items-center font-bold underline decoration-2 underline-offset-4"
          >
            Mano paskyra
          </Link>
          <span className="ml-auto text-sm text-ink/70">{session.email}</span>
          <LogoutButton />
        </nav>
      </div>
      {children}
    </div>
  );
}
