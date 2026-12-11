import { formatCentsToEuros } from '@bigsale/contracts/client';
import type { AiRunOutput, ExperimentMode, LabItemDetail, LabRun } from '@bigsale/contracts';
import {
  criticalFactualLabel,
  criticalSafetyLabel,
  MODE_DESCRIPTIONS,
  MODE_LABELS,
  RUN_STATUS_LABELS,
  VERDICT_CLASSES,
  VERDICT_LABELS,
} from '../../../../../../lib/lab-labels';
import { formatDateTime } from '../../../../../../lib/labels';
import { EvaluationForm } from './evaluation-form';

const MODES: ExperimentMode[] = ['A', 'B', 'C'];

function runsByMode(item: LabItemDetail): Record<ExperimentMode, LabRun[]> {
  const grouped: Record<ExperimentMode, LabRun[]> = { A: [], B: [], C: [] };
  for (const run of item.runs) {
    grouped[run.mode].push(run);
  }
  return grouped;
}

function latestSucceeded(runs: LabRun[]): LabRun | null {
  return runs.find((run) => run.status === 'succeeded') ?? null;
}

function euros(cents: number | null): string {
  return cents === null ? 'Nenurodyta' : `${formatCentsToEuros(cents)} €`;
}

function confidenceLabel(confidence: AiRunOutput['identification']['confidence']): string {
  switch (confidence) {
    case 'low':
      return 'žemas';
    case 'medium':
      return 'vidutinis';
    case 'high':
      return 'aukštas';
  }
}

function MockBanner() {
  return (
    <p className="mt-2 inline-flex items-center rounded-full bg-ink px-3 py-1 text-xs font-black uppercase tracking-[0.12em] text-paper">
      MOCK – ne produkcijos rezultatas
    </p>
  );
}

export function RunsSection({ item }: { item: LabItemDetail }) {
  return (
    <section aria-labelledby="runs-heading" className="rounded-2xl border border-ink/15 bg-white p-5">
      <h2 id="runs-heading" className="text-lg font-black">
        Paleidimai
      </h2>
      <p className="mt-1 text-sm text-ink/70">
        Kiekvienas paleidimas, įskaitant pakartotinį, kuria naują įrašą. Ankstesni rezultatai
        neperrašomi.
      </p>

      {item.runs.length === 0 ? (
        <p className="mt-3 text-base text-ink/70">Paleidimų dar nėra.</p>
      ) : (
        <ul className="mt-4 grid gap-2">
          {item.runs.map((run) => (
            <li key={run.id} className="rounded-xl border border-ink/15 bg-paper p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold">
                  {MODE_LABELS[run.mode]} · bandymas {run.attempt}
                </p>
                <span className="rounded-full bg-ink/10 px-2.5 py-0.5 text-xs font-bold">
                  {RUN_STATUS_LABELS[run.status]}
                </span>
              </div>
              <dl className="mt-2 grid grid-cols-2 gap-2 text-sm text-ink/70 sm:grid-cols-4">
                <div>
                  <dt className="font-bold text-ink">Trukmė</dt>
                  <dd>{run.durationMs === null ? '–' : `${run.durationMs} ms`}</dd>
                </div>
                <div>
                  <dt className="font-bold text-ink">Tokenai</dt>
                  <dd>
                    {run.cost === null
                      ? '–'
                      : `${run.cost.inputTokens} / ${run.cost.outputTokens}`}
                  </dd>
                </div>
                <div>
                  <dt className="font-bold text-ink">Paieškos</dt>
                  <dd>{run.cost === null ? '–' : run.cost.searchCalls}</dd>
                </div>
                <div>
                  <dt className="font-bold text-ink">Kaštas</dt>
                  <dd>{run.cost === null ? '–' : `${(run.cost.costMicroUsd / 1_000_000).toFixed(4)} USD`}</dd>
                </div>
              </dl>
              <p className="mt-2 text-xs text-ink/60">
                {run.provider} · {run.modelId} · promptas {run.promptVersion} ·{' '}
                {run.startedAt ? formatDateTime(run.startedAt) : 'nepradėta'}
              </p>
              {run.error ? (
                <p className="mt-2 text-sm font-semibold text-pop-magenta">
                  Klaida: {run.error}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function OutputCard({ run }: { run: LabRun }) {
  const output = run.output;
  if (!output) {
    return null;
  }
  return (
    <article className="rounded-xl border border-ink/15 bg-paper p-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-black">
          {MODE_LABELS[run.mode]} · bandymas {run.attempt}
        </h3>
        <MockBanner />
      </header>

      <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="font-bold">Modelis</dt>
          <dd className="text-ink/70">{output.identification.model ?? 'Nežinoma'}</dd>
        </div>
        <div>
          <dt className="font-bold">Gamintojas</dt>
          <dd className="text-ink/70">{output.identification.manufacturer ?? 'Nežinoma'}</dd>
        </div>
        <div>
          <dt className="font-bold">Pasitikėjimas</dt>
          <dd className="text-ink/70">{confidenceLabel(output.identification.confidence)}</dd>
        </div>
        <div>
          <dt className="font-bold">Kategorija</dt>
          <dd className="text-ink/70">{output.category ?? 'Nežinoma'}</dd>
        </div>
        <div>
          <dt className="font-bold">Būklė</dt>
          <dd className="text-ink/70">{output.condition ?? 'Nežinoma'}</dd>
        </div>
        <div>
          <dt className="font-bold">Kainos pasiūlymas</dt>
          <dd className="text-ink/70">
            {output.priceSuggestion === null
              ? 'Nepasiūlyta'
              : `${formatCentsToEuros(output.priceSuggestion.amountCents)} €`}
          </dd>
        </div>
      </dl>

      <div className="mt-3">
        <p className="text-sm font-bold">Aprašymas</p>
        <p className="mt-1 whitespace-pre-line text-sm text-ink/70">{output.description}</p>
      </div>

      <div className="mt-3">
        <p className="text-sm font-bold">Atributai ({output.attributes.length})</p>
        {output.attributes.length === 0 ? (
          <p className="mt-1 text-sm text-ink/70">Nėra.</p>
        ) : (
          <ul className="mt-1 space-y-1 text-sm text-ink/70">
            {output.attributes.map((attribute, index) => (
              <li key={`${attribute.name}-${index}`}>
                {attribute.name}: {attribute.value ?? 'Nežinoma'}
                {attribute.sourceUrl === null ? ' (šaltinio nėra)' : ` (${attribute.sourceUrl})`}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-3">
        <p className="text-sm font-bold">Saugos vėliavos</p>
        <p className="mt-1 text-sm text-ink/70">
          {output.safetyFlags.length === 0 ? 'Nėra.' : output.safetyFlags.join(', ')}
        </p>
      </div>

      <div className="mt-3">
        <p className="text-sm font-bold">Šaltiniai</p>
        <p className="mt-1 text-sm text-ink/70">
          {output.sources.length === 0 ? 'Šaltinių nėra (mock).' : output.sources.length}
        </p>
      </div>

      {output.warnings.length > 0 ? (
        <p className="mt-3 text-sm font-semibold text-pop-magenta">
          {output.warnings.join(' · ')}
        </p>
      ) : null}

      <details className="mt-3">
        <summary className="min-h-11 cursor-pointer text-sm font-bold">
          Techninė informacija
        </summary>
        <dl className="mt-2 grid gap-2 text-sm text-ink/70 sm:grid-cols-2">
          <div>
            <dt className="font-bold text-ink">Įvestis (allowlist)</dt>
            <dd>
              Nuotraukos: {run.inputSnapshot.photos.length}
              {run.inputSnapshot.barcode ? ` · barkodas ${run.inputSnapshot.barcode}` : ''}
              {run.inputSnapshot.condition ? ` · būklė ${run.inputSnapshot.condition}` : ''}
              {run.inputSnapshot.costCents !== undefined
                ? ` · savikaina ${formatCentsToEuros(run.inputSnapshot.costCents)} €`
                : ''}
              {run.inputSnapshot.physicalCheck ? ' · fizinio patikrinimo pastaba' : ''}
            </dd>
          </div>
          <div>
            <dt className="font-bold text-ink">Modelis / promptas</dt>
            <dd>
              {run.modelId} · {run.promptVersion}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="font-bold text-ink">Parametrai</dt>
            <dd>{JSON.stringify(run.parameters)}</dd>
          </div>
        </dl>
      </details>
    </article>
  );
}

export function ResultsSection({ item }: { item: LabItemDetail }) {
  const grouped = runsByMode(item);
  const succeeded = MODES.flatMap((mode) => {
    const run = latestSucceeded(grouped[mode]);
    return run ? [run] : [];
  });

  return (
    <section
      aria-labelledby="results-heading"
      className="rounded-2xl border border-ink/15 bg-white p-5"
    >
      <h2 id="results-heading" className="text-lg font-black">
        Rezultatai
      </h2>
      <p className="mt-1 text-sm text-ink/70">
        Vienam režimui rodomas naujausias sėkmingas paleidimas. Visi bandymai lieka žemiau
        esančioje istorijoje.
      </p>
      {succeeded.length === 0 ? (
        <p className="mt-3 text-base text-ink/70">Sėkmingų rezultatų dar nėra.</p>
      ) : (
        <div className="mt-4 grid gap-3">
          {succeeded.map((run) => (
            <OutputCard key={run.id} run={run} />
          ))}
        </div>
      )}
    </section>
  );
}

export function ComparisonSection({ item }: { item: LabItemDetail }) {
  const groundTruth = item.groundTruth;
  if (!groundTruth) {
    return null;
  }
  const grouped = runsByMode(item);

  return (
    <section
      aria-labelledby="comparison-heading"
      className="rounded-2xl border border-ink/15 bg-white p-5"
    >
      <h2 id="comparison-heading" className="text-lg font-black">
        Palyginimas su etalonu
      </h2>
      <p className="mt-1 text-sm text-ink/70">
        Etalonas – žmogaus nuoroda, užfiksuota prieš AI. Palyginimas yra faktų lentelė, ne
        automatinis nugalėtojas.
      </p>

      <div className="mt-4 grid gap-3">
        {MODES.map((mode) => {
          const run = latestSucceeded(grouped[mode]);
          const output = run?.output ?? null;
          return (
            <article key={mode} className="rounded-xl border border-ink/15 bg-paper p-4">
              <h3 className="text-base font-black">{MODE_LABELS[mode]}</h3>
              <p className="text-xs text-ink/60">{MODE_DESCRIPTIONS[mode]}</p>

              {!run || !output ? (
                <p className="mt-2 text-sm text-ink/70">Nėra sėkmingo rezultato.</p>
              ) : (
                <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="font-bold">Modelis</dt>
                    <dd className="text-ink/70">
                      Etalonas: {groundTruth.model}
                      <br />
                      AI (mock): {output.identification.model ?? 'Nežinoma'}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-bold">Gamintojas</dt>
                    <dd className="text-ink/70">
                      Etalonas: {groundTruth.manufacturer ?? 'Nenurodyta'}
                      <br />
                      AI (mock): {output.identification.manufacturer ?? 'Nežinoma'}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-bold">Būklė</dt>
                    <dd className="text-ink/70">
                      Etalonas: {groundTruth.condition ?? 'Nenurodyta'}
                      <br />
                      AI (mock): {output.condition ?? 'Nežinoma'}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-bold">Kaina</dt>
                    <dd className="text-ink/70">
                      Etalonas: {euros(groundTruth.marketPriceCents)}
                      <br />
                      AI (mock):{' '}
                      {output.priceSuggestion === null
                        ? 'Nepasiūlyta'
                        : `${formatCentsToEuros(output.priceSuggestion.amountCents)} €`}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-bold">Atributai</dt>
                    <dd className="text-ink/70">
                      Etalonas: {Object.keys(groundTruth.attributes).length}
                      <br />
                      AI (mock): {output.attributes.length}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-bold">Saugos vėliavos</dt>
                    <dd className="text-ink/70">
                      Etalonas:{' '}
                      {groundTruth.safetyFlags.length === 0
                        ? 'Nėra'
                        : groundTruth.safetyFlags.join(', ')}
                      <br />
                      AI (mock):{' '}
                      {output.safetyFlags.length === 0 ? 'Nėra' : output.safetyFlags.join(', ')}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="font-bold">Vertinimas</dt>
                    <dd className="text-ink/70">
                      {run.evaluation
                        ? `${VERDICT_LABELS[run.evaluation.verdict]} · komercinė ${run.evaluation.commercialScore}/5 · kalba ${run.evaluation.lithuanianScore}/5`
                        : 'Dar neįvertinta'}
                    </dd>
                  </div>
                </dl>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function EvaluationSection({
  item,
  sessionEmail,
}: {
  item: LabItemDetail;
  sessionEmail: string;
}) {
  const evaluable = item.runs.filter((run) => run.status === 'succeeded');

  return (
    <section
      aria-labelledby="evaluation-heading"
      className="rounded-2xl border border-ink/15 bg-white p-5"
    >
      <h2 id="evaluation-heading" className="text-lg font-black">
        Vertinimas
      </h2>
      <p className="mt-1 text-sm text-ink/70">
        Kritinės faktinės ir kritinės saugos klaidos vertinamos atskirai. Bet kuri kritinė klaida
        reiškia „Atmesti“.
      </p>

      {evaluable.length === 0 ? (
        <p className="mt-3 text-base text-ink/70">Vertinti kol kas nėra ko.</p>
      ) : (
        <div className="mt-4 grid gap-3">
          {evaluable.map((run) => (
            <details
              key={run.id}
              open={Boolean(run.evaluation) === false}
              className="rounded-xl border border-ink/15 bg-paper p-3"
            >
              <summary className="min-h-11 cursor-pointer font-bold">
                {MODE_LABELS[run.mode]} · bandymas {run.attempt} ·{' '}
                {run.evaluation ? VERDICT_LABELS[run.evaluation.verdict] : 'neįvertinta'}
              </summary>

              {run.evaluation ? (
                <div className="mt-3 rounded-xl border border-ink/15 bg-white p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${VERDICT_CLASSES[run.evaluation.verdict]}`}
                    >
                      {VERDICT_LABELS[run.evaluation.verdict]}
                    </span>
                    <span className="text-sm text-ink/70">
                      Komercinė {run.evaluation.commercialScore}/5 · kalba{' '}
                      {run.evaluation.lithuanianScore}/5
                    </span>
                  </div>
                  <dl className="mt-2 grid gap-2 text-sm text-ink/70 sm:grid-cols-2">
                    <div>
                      <dt className="font-bold text-ink">Kritinės faktinės klaidos</dt>
                      <dd>
                        {run.evaluation.criticalFactualErrors.length === 0
                          ? 'Nėra'
                          : run.evaluation.criticalFactualErrors
                              .map((value) => criticalFactualLabel(value))
                              .join(', ')}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-bold text-ink">Kritinės saugos klaidos</dt>
                      <dd>
                        {run.evaluation.criticalSafetyErrors.length === 0
                          ? 'Nėra'
                          : run.evaluation.criticalSafetyErrors
                              .map((value) => criticalSafetyLabel(value))
                              .join(', ')}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-bold text-ink">Nekritinės klaidos</dt>
                      <dd>
                        {run.evaluation.noncriticalErrors.length === 0
                          ? 'Nėra'
                          : run.evaluation.noncriticalErrors.join('; ')}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-bold text-ink">Vertintojas</dt>
                      <dd>
                        {run.evaluation.evaluator} ·{' '}
                        {formatDateTime(run.evaluation.evaluatedAt)}
                      </dd>
                    </div>
                  </dl>
                  {run.evaluation.notes ? (
                    <p className="mt-2 whitespace-pre-line text-sm text-ink/70">
                      {run.evaluation.notes}
                    </p>
                  ) : null}
                </div>
              ) : null}

              <EvaluationForm
                runId={run.id}
                expItemId={item.id}
                defaultEvaluator={sessionEmail}
                existing={run.evaluation}
              />
            </details>
          ))}
        </div>
      )}
    </section>
  );
}
