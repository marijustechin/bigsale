import { formatCentsToEuros } from '@bigsale/contracts/client';
import { UuidSchema, type LabItemDetail } from '@bigsale/contracts';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fetchLabItem } from '../../../../../../lib/lab';
import { LAB_STATUS_CLASSES, LAB_STATUS_LABELS } from '../../../../../../lib/lab-labels';
import { conditionLabel, formatDateTime } from '../../../../../../lib/labels';
import { requireAdminSession } from '../../../../../../lib/session';
import { GroundTruthForm } from './ground-truth-form';
import {
  ComparisonSection,
  EvaluationSection,
  ResultsSection,
  RunsSection,
} from './item-sections';
import { RunControls } from './run-controls';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Eksperimentas',
};

function IntakeSection({ item }: { item: LabItemDetail }) {
  const photos = item.intake.photos;
  return (
    <section aria-labelledby="intake-heading" className="rounded-2xl border border-ink/15 bg-white p-5">
      <h2 id="intake-heading" className="text-lg font-black">
        Prekė
      </h2>
      <p className="mt-1 text-sm text-ink/70">
        Duomenys iš BS-003 įkėlimo. Laboratorijoje jie nekeičiami.
      </p>

      <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="font-bold">Kategorija (laboratorijos)</dt>
          <dd className="text-ink/70">{item.category}</dd>
        </div>
        <div>
          <dt className="font-bold">Užrašas</dt>
          <dd className="text-ink/70">{item.titleHint ?? 'Nenurodyta'}</dd>
        </div>
        <div>
          <dt className="font-bold">Barkodas</dt>
          <dd className="text-ink/70">{item.intake.barcode ?? 'Nenurodyta'}</dd>
        </div>
        <div>
          <dt className="font-bold">Būklė</dt>
          <dd className="text-ink/70">{conditionLabel(item.intake.condition)}</dd>
        </div>
        <div>
          <dt className="font-bold">Savikaina</dt>
          <dd className="text-ink/70">
            {item.intake.costCents === null
              ? 'Nenurodyta'
              : `${formatCentsToEuros(item.intake.costCents)} €`}
          </dd>
        </div>
        <div>
          <dt className="font-bold">Įkelta</dt>
          <dd className="text-ink/70">{formatDateTime(item.intake.createdAt)}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="font-bold">Fizinio patikrinimo pastaba</dt>
          <dd className="whitespace-pre-line text-ink/70">
            {item.intake.physicalCheck ?? 'Nenurodyta'}
          </dd>
        </div>
      </dl>

      <h3 className="mt-5 text-base font-black">Nuotraukos ({photos.length})</h3>
      <ol className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {photos.map((photo, index) => (
          <li key={photo.id} className="overflow-hidden rounded-xl border border-ink/15 bg-paper">
            {photo.status === 'ready' ? (
              <a
                href={`/api/admin/items/${item.intakeItemId}/photos/${photo.id}/main`}
                target="_blank"
                rel="noreferrer"
                aria-label={`Atidaryti nuotrauką ${index + 1} didesniu formatu`}
                className="block"
              >
                <span className="relative block aspect-square">
                  <Image
                    src={`/api/admin/items/${item.intakeItemId}/photos/${photo.id}/thumb`}
                    alt={`Prekės nuotrauka ${index + 1}`}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 45vw, 22vw"
                    className="object-cover"
                  />
                </span>
              </a>
            ) : (
              <div className="grid aspect-square place-items-center bg-ink/5 p-2 text-center text-sm font-semibold text-ink/60">
                {photo.status === 'failed' ? 'Nepavyko apdoroti' : 'Apdorojama…'}
              </div>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

function GroundTruthSection({ item, sessionEmail }: { item: LabItemDetail; sessionEmail: string }) {
  const groundTruth = item.groundTruth;
  return (
    <section
      aria-labelledby="ground-truth-heading"
      className="rounded-2xl border border-ink/15 bg-white p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="ground-truth-heading" className="text-lg font-black">
          Etalonas
        </h2>
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${
            groundTruth?.lockedAt
              ? 'bg-pop-blue/15 text-ink ring-pop-blue/50'
              : 'bg-ink/10 text-ink ring-ink/30'
          }`}
        >
          {groundTruth?.lockedAt ? 'Užrakintas' : 'Juodraštis'}
        </span>
      </div>

      {groundTruth?.lockedAt ? (
        <>
          <p className="mt-1 text-sm text-ink/70">
            Užrakintas {formatDateTime(groundTruth.lockedAt)}. Nuo to laiko nekeičiamas ir niekada
            nesiunčiamas AI.
          </p>
          <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-bold">Modelis</dt>
              <dd className="text-ink/70">{groundTruth.model}</dd>
            </div>
            <div>
              <dt className="font-bold">Gamintojas</dt>
              <dd className="text-ink/70">{groundTruth.manufacturer ?? 'Nenurodyta'}</dd>
            </div>
            <div>
              <dt className="font-bold">Būklė</dt>
              <dd className="text-ink/70">{groundTruth.condition ?? 'Nenurodyta'}</dd>
            </div>
            <div>
              <dt className="font-bold">Rinkos kaina</dt>
              <dd className="text-ink/70">
                {groundTruth.marketPriceCents === null
                  ? 'Nenurodyta'
                  : `${formatCentsToEuros(groundTruth.marketPriceCents)} €`}
              </dd>
            </div>
            <div>
              <dt className="font-bold">Defektai</dt>
              <dd className="whitespace-pre-line text-ink/70">
                {groundTruth.defects ?? 'Nenurodyta'}
              </dd>
            </div>
            <div>
              <dt className="font-bold">Komplektacija</dt>
              <dd className="whitespace-pre-line text-ink/70">
                {groundTruth.included ?? 'Nenurodyta'}
              </dd>
            </div>
            <div>
              <dt className="font-bold">Saugos vėliavos</dt>
              <dd className="text-ink/70">
                {groundTruth.safetyFlags.length === 0 ? 'Nėra' : groundTruth.safetyFlags.join(', ')}
              </dd>
            </div>
            <div>
              <dt className="font-bold">Kainos šaltiniai</dt>
              <dd className="text-ink/70">
                {groundTruth.priceSources.length === 0
                  ? 'Nėra'
                  : groundTruth.priceSources
                      .map((source) =>
                        source.url ? `${source.label} (${source.url})` : source.label,
                      )
                      .join(', ')}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="font-bold">Atributai</dt>
              <dd className="text-ink/70">
                {Object.keys(groundTruth.attributes).length === 0
                  ? 'Nėra'
                  : Object.entries(groundTruth.attributes)
                      .map(([name, value]) => `${name}: ${value}`)
                      .join(' · ')}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="font-bold">Fiksavo</dt>
              <dd className="text-ink/70">
                {groundTruth.evaluator} · {formatDateTime(groundTruth.recordedAt)}
              </dd>
            </div>
          </dl>
        </>
      ) : (
        <>
          <p className="mt-1 text-sm text-ink/70">
            Užfiksuokite faktus prieš paleisdami AI. Etalonas užrakinamas prieš pirmą paleidimą.
          </p>
          <GroundTruthForm
            expItemId={item.id}
            groundTruth={groundTruth}
            defaultEvaluator={sessionEmail}
          />
        </>
      )}
    </section>
  );
}

export default async function LabItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const parsedId = UuidSchema.safeParse(id);
  if (!parsedId.success) {
    notFound();
  }

  const session = await requireAdminSession(`/admin/lab/items/${id}`);

  let item: LabItemDetail | null = null;
  let loadFailed = false;
  try {
    item = await fetchLabItem(session.cookieHeader, parsedId.data);
  } catch {
    loadFailed = true;
  }

  if (loadFailed) {
    return (
      <main id="turinys" className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
        <div role="alert" className="rounded-2xl border border-pop-magenta/40 bg-white p-5">
          <h1 className="text-2xl font-black">Nepavyko gauti eksperimento</h1>
          <p className="mt-2 text-base text-ink/70">Patikrinkite ryšį ir atnaujinkite puslapį.</p>
        </div>
      </main>
    );
  }

  if (!item) {
    notFound();
  }

  const locked = Boolean(item.groundTruth?.lockedAt);

  return (
    <main id="turinys" className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-pop-magenta">
            Eksperimentas
          </p>
          <h1 className="mt-1 text-3xl font-black tracking-tight">
            {item.category} · #{item.id.slice(0, 8)}
          </h1>
          <p className="mt-1 text-sm text-ink/70">
            Prekė #{item.intakeItemId.slice(0, 8)} · sukurta {formatDateTime(item.createdAt)}
          </p>
        </div>
        <div className="flex flex-col items-start gap-2">
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${LAB_STATUS_CLASSES[item.status]}`}
          >
            {LAB_STATUS_LABELS[item.status]}
          </span>
          <Link
            href="/admin/lab"
            className="inline-flex min-h-11 items-center font-bold underline decoration-2 underline-offset-4"
          >
            Grįžti į laboratorijos sąrašą
          </Link>
        </div>
      </div>

      <div className="space-y-5">
        <IntakeSection item={item} />
        <GroundTruthSection item={item} sessionEmail={session.email} />

        <section
          aria-labelledby="run-controls-heading"
          className="rounded-2xl border border-ink/15 bg-white p-5"
        >
          <h2 id="run-controls-heading" className="text-lg font-black">
            Paleisti AI (mock)
          </h2>
          <p className="mt-1 text-sm text-ink/70">
            Pasirinkite vieną režimą arba visus tris vienu veiksmu. Režimai skiriasi tik tuo,
            kokie įvesties laukai siunčiami.
          </p>
          <RunControls
            expItemId={item.id}
            locked={locked}
            pending={item.runs.some(
              (run) => run.status === 'queued' || run.status === 'running',
            )}
          />
        </section>

        <RunsSection item={item} />
        <ResultsSection item={item} />
        <ComparisonSection item={item} />
        <EvaluationSection item={item} sessionEmail={session.email} />
      </div>
    </main>
  );
}
