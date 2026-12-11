import Link from 'next/link';
import type { ReactNode } from 'react';

export default function LabLayout({ children }: { children: ReactNode }) {
  return (
    <div>
      <div className="border-b-4 border-pop-magenta bg-ink text-paper">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 sm:px-6">
          <span className="rounded-full bg-pop-magenta px-2.5 py-0.5 text-xs font-black uppercase tracking-[0.14em] text-white">
            AI
          </span>
          <p className="text-sm font-semibold">
            AI apdorojimas · rezultatai nėra produkcijos duomenys · nieko nepublikuojame
          </p>
          <nav aria-label="AI apdorojimo navigacija" className="ml-auto flex flex-wrap gap-4">
            <Link
              href="/admin/lab"
              className="inline-flex min-h-11 items-center font-bold underline decoration-2 underline-offset-4"
            >
              Prekių sąrašas
            </Link>
            <Link
              href="/admin"
              className="inline-flex min-h-11 items-center font-bold underline decoration-2 underline-offset-4"
            >
              Grįžti į administravimą
            </Link>
          </nav>
        </div>
      </div>
      {children}
    </div>
  );
}
