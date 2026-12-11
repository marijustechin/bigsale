import type { LabCandidate, LabItemSummary } from '@bigsale/contracts';
import type { Metadata } from 'next';
import Link from 'next/link';
import { fetchLabCandidates, fetchLabItems } from '../../../../lib/lab';
import { LAB_STATUS_CLASSES, LAB_STATUS_LABELS } from '../../../../lib/lab-labels';
import { formatDateTime } from '../../../../lib/labels';
import { requireAdminSession } from '../../../../lib/session';
import { NewExperiment } from './new-experiment';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'BS-001 laboratorija',
};

export default async function LabListPage() {
  const session = await requireAdminSession('/admin/lab');

  let items: LabItemSummary[] = [];
  let candidates: LabCandidate[] = [];
  let loadFailed = false;
  try {
    [items, candidates] = await Promise.all([
      fetchLabItems(session.cookieHeader),
      fetchLabCandidates(session.cookieHeader),
    ]);
  } catch {
    loadFailed = true;
  }

  return (
    <main id="turinys" className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-pop-magenta">
          Eksperimentų laboratorija
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
          BS-001 laboratorija
        </h1>
        <p className="mt-3 max-w-prose text-base text-ink/70">
          Etalonas užfiksuojamas prieš AI, tada paleidžiami įvesties režimai A/B/C. Šiuo metu
          veikia MOCK AI: jokių tinklo kvietimų, jokių mokamų užklausų, rezultatai – testiniai.
        </p>
      </div>

      <div className="space-y-6">
        <NewExperiment candidates={candidates} />

        <section aria-labelledby="lab-items-heading" className="rounded-2xl border border-ink/15 bg-white p-5">
          <h2 id="lab-items-heading" className="text-lg font-black">
            Eksperimentai
          </h2>

          {loadFailed ? (
            <div role="alert" className="mt-3 rounded-xl border border-pop-magenta/40 bg-paper p-4">
              <p className="font-bold">Nepavyko gauti eksperimentų sąrašo</p>
              <p className="mt-1 text-sm text-ink/70">
                Patikrinkite ryšį ir atnaujinkite puslapį.
              </p>
            </div>
          ) : items.length === 0 ? (
            <p className="mt-3 text-base text-ink/70">Eksperimentų dar nėra.</p>
          ) : (
            <ul className="mt-4 grid gap-3">
              {items.map((item) => (
                <li key={item.id} className="rounded-xl border border-ink/15 bg-paper p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-base font-black">{item.category}</p>
                      {item.titleHint ? (
                        <p className="text-sm text-ink/70">{item.titleHint}</p>
                      ) : null}
                      <p className="mt-1 text-xs text-ink/60">
                        Eksperimentas #{item.id.slice(0, 8)} · prekė #{item.intakeItemId.slice(0, 8)}{' '}
                        · sukurta {formatDateTime(item.createdAt)}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${LAB_STATUS_CLASSES[item.status]}`}
                    >
                      {LAB_STATUS_LABELS[item.status]}
                    </span>
                  </div>

                  <dl className="mt-3 grid grid-cols-2 gap-2 text-sm text-ink/70 sm:grid-cols-4">
                    <div>
                      <dt className="font-bold text-ink">Nuotraukos</dt>
                      <dd>{item.photoCount}</dd>
                    </div>
                    <div>
                      <dt className="font-bold text-ink">Paleidimai</dt>
                      <dd>{item.runCount}</dd>
                    </div>
                    <div>
                      <dt className="font-bold text-ink">Įvertinta</dt>
                      <dd>
                        {item.evaluatedCount} / {item.runCount}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-bold text-ink">Etalonas</dt>
                      <dd>{item.groundTruthLocked ? 'Užrakintas' : 'Dar ne'}</dd>
                    </div>
                  </dl>

                  <Link
                    href={`/admin/lab/items/${item.id}`}
                    className="mt-3 inline-flex min-h-11 items-center font-bold underline decoration-2 underline-offset-4"
                  >
                    Atidaryti eksperimentą
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
