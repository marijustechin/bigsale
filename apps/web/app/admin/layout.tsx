import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Administravimas',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh">
      <a
        href="#turinys"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-3 focus:font-bold focus:text-paper"
      >
        Pereiti prie turinio
      </a>
      <header className="border-b border-ink/15">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/admin" className="flex min-h-11 items-center gap-2">
            <span
              aria-hidden
              className="grid size-9 place-items-center rounded-md bg-pop-yellow text-base font-black text-ink ring-2 ring-ink"
            >
              B
            </span>
            <span className="text-lg font-black tracking-tight">BigSale</span>
            <span className="rounded-full border border-ink/20 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-ink/70">
              Administravimas
            </span>
          </Link>
          <nav aria-label="Pagrindinė navigacija">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center px-2 font-semibold text-ink/70 underline decoration-2 underline-offset-4"
            >
              Pradžia
            </Link>
          </nav>
        </div>
      </header>
      {children}
      <footer className="mx-auto max-w-5xl px-4 pb-8 text-sm text-ink/60 sm:px-6">
        BS-003 · Prekės įvedimas ir nuotraukos. Parduotuvės vitrina – <code>prototype/</code>.
      </footer>
    </div>
  );
}
