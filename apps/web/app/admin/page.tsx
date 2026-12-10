import { HealthStatus } from '../../components/health-status';

export const dynamic = 'force-dynamic';

export default function AdminPage() {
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
          <h1
            id="admin-heading"
            className="mt-2 text-3xl font-black tracking-tight sm:text-4xl"
          >
            BigSale administravimas
          </h1>
          <p className="mt-3 max-w-prose text-base text-ink/70">
            Sistema ruošiama. Prekių įvedimas, nuotraukos ir AI apdorojimas bus pridėti BS-003–BS-005
            užduotyse.
          </p>

          <div className="mt-7">
            <button
              type="button"
              disabled
              aria-describedby="prideti-pastaba"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-pop-yellow px-5 text-base font-bold text-ink ring-2 ring-ink disabled:cursor-not-allowed disabled:opacity-50"
            >
              Pridėti prekę
            </button>
            <p id="prideti-pastaba" className="mt-2 text-sm font-medium text-ink/60">
              Bus BS-003
            </p>
          </div>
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
              Toliau
            </h2>
            <ol className="mt-3 space-y-2 text-sm text-ink/70">
              <li>BS-003 · prekės įvedimas ir nuotraukos</li>
              <li>BS-004 · BS-001 rezultatų palyginimas</li>
              <li>BS-005 · OpenAI adapteris</li>
            </ol>
          </section>
        </div>
      </div>
    </main>
  );
}
