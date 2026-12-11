import Link from 'next/link';
import { HealthStatus } from '../../../components/health-status';
import { ItemsPanel } from '../../../components/items-panel';

export const dynamic = 'force-dynamic';

export default function AdminDashboardPage() {
  return (
    <main id="turinys" className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <section
          aria-labelledby="admin-heading"
          className="rounded-2xl border border-ink/15 bg-white p-5 sm:p-7"
        >
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-pop-magenta">
            Išmanusis administravimas
          </p>
          <h1 id="admin-heading" className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
            BigSale administravimas
          </h1>
          <p className="mt-3 max-w-prose text-base text-ink/70">
            Nufotografuokite prekę, įkelkite nuotraukas ir iškart pereikite prie kitos. Papildoma
            informacija neprivaloma.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/admin/items/new"
              className="inline-flex min-h-14 items-center justify-center rounded-xl bg-pop-yellow px-7 text-lg font-black text-ink ring-2 ring-ink"
            >
              Pridėti prekę
            </Link>
            <Link
              href="/admin/products"
              className="inline-flex min-h-14 items-center justify-center rounded-xl border-2 border-ink bg-white px-6 text-base font-black text-ink"
            >
              Atidaryti katalogą
            </Link>
          </div>
          <p className="mt-3 text-sm font-medium text-ink/60">
            Kamera arba galerija · 1–8 nuotraukos · AI paruošia prekę automatiškai
          </p>
        </section>

        <div className="space-y-4">
          <HealthStatus />
          <section
            aria-labelledby="next-heading"
            className="rounded-2xl border border-ink/15 bg-white p-5"
          >
            <h2
              id="next-heading"
              className="text-sm font-bold uppercase tracking-[0.12em] text-ink/60"
            >
              Kaip veikia
            </h2>
            <ol className="mt-3 space-y-2 text-sm text-ink/70">
              <li>1. Nufotografuokite arba pasirinkite nuotraukas.</li>
              <li>2. Jei reikia, įveskite būklę, pastabą, savikainą.</li>
              <li>3. Įkelkite ir tęskite su kita preke.</li>
              <li>4. AI paruošia kortelę; prekė atsiranda kataloge.</li>
            </ol>
          </section>
        </div>
      </div>

      <div className="mt-6">
        <ItemsPanel />
      </div>
    </main>
  );
}
