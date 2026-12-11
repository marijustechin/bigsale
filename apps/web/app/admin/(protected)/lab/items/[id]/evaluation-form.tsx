'use client';

import { readErrorResponse } from '@bigsale/contracts/client';
import type {
  CriticalFactualError,
  CriticalSafetyError,
  Evaluation,
  EvaluationVerdict,
} from '@bigsale/contracts';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import {
  CRITICAL_FACTUAL_OPTIONS,
  CRITICAL_SAFETY_OPTIONS,
  VERDICT_LABELS,
} from '../../../../../../lib/lab-labels';

const SCORES = [1, 2, 3, 4, 5];

export function EvaluationForm({
  runId,
  expItemId,
  defaultEvaluator,
  existing,
}: {
  runId: string;
  expItemId: string;
  defaultEvaluator: string;
  existing: Evaluation | null;
}) {
  const router = useRouter();
  // No default verdict: the evaluator must choose explicitly, so the form never
  // nudges a result towards PUBLISH.
  const [verdict, setVerdict] = useState<EvaluationVerdict | null>(existing?.verdict ?? null);
  const [commercialScore, setCommercialScore] = useState(existing?.commercialScore ?? 3);
  const [lithuanianScore, setLithuanianScore] = useState(existing?.lithuanianScore ?? 3);
  const [identificationOk, setIdentificationOk] = useState(existing?.identificationOk ?? false);
  const [attributesOk, setAttributesOk] = useState(existing?.attributesOk ?? false);
  const [priceOk, setPriceOk] = useState(existing?.priceOk ?? false);
  const [factualErrors, setFactualErrors] = useState<CriticalFactualError[]>(
    existing?.criticalFactualErrors ?? [],
  );
  const [safetyErrors, setSafetyErrors] = useState<CriticalSafetyError[]>(
    existing?.criticalSafetyErrors ?? [],
  );
  const [noncriticalErrors, setNoncriticalErrors] = useState(
    (existing?.noncriticalErrors ?? []).join('\n'),
  );
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [evaluator, setEvaluator] = useState(existing?.evaluator ?? defaultEvaluator);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function toggle<T>(list: T[], value: T, checked: boolean): T[] {
    if (checked) {
      return list.includes(value) ? list : [...list, value];
    }
    return list.filter((item) => item !== value);
  }

  async function save(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (saving) {
      return;
    }
    if (!verdict) {
      setError('Pasirinkite išvadą: publikuoti, taisyti ar atmesti.');
      return;
    }
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const response = await fetch(`/api/admin/lab/runs/${runId}/evaluation`, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          verdict,
          commercialScore,
          lithuanianScore,
          identificationOk,
          attributesOk,
          priceOk,
          criticalFactualErrors: factualErrors,
          criticalSafetyErrors: safetyErrors,
          noncriticalErrors: noncriticalErrors
            .split('\n')
            .map((line) => line.trim())
            .filter((line) => line !== ''),
          notes: notes.trim() === '' ? null : notes.trim(),
          evaluator: evaluator.trim(),
        }),
      });
      if (response.status === 401) {
        window.location.assign(`/admin/login?returnUrl=/admin/lab/items/${expItemId}`);
        return;
      }
      if (!response.ok) {
        const parsed = readErrorResponse(await response.json());
        setError(parsed ? parsed.error.message : 'Nepavyko išsaugoti vertinimo.');
        return;
      }
      setSaved(true);
      router.refresh();
    } catch {
      setError('Nepavyko išsaugoti vertinimo. Patikrinkite ryšį.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={(event) => void save(event)} className="mt-3 grid gap-4">
      <fieldset>
        <legend className="text-sm font-bold">Išvada</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {(Object.keys(VERDICT_LABELS) as EvaluationVerdict[]).map((option) => (
            <label
              key={option}
              className="flex min-h-11 items-center gap-2 rounded-xl border border-ink/25 px-3 text-sm font-semibold"
            >
              <input
                type="radio"
                name={`verdict-${runId}`}
                value={option}
                checked={verdict === option}
                onChange={() => setVerdict(option)}
                className="size-5"
              />
              {VERDICT_LABELS[option]}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`commercial-${runId}`} className="block text-sm font-bold">
            Komercinė kokybė (1–5)
          </label>
          <select
            id={`commercial-${runId}`}
            value={commercialScore}
            onChange={(event) => setCommercialScore(Number(event.target.value))}
            className="mt-1 min-h-11 w-full rounded-xl border border-ink/25 bg-paper px-3 text-base"
          >
            {SCORES.map((score) => (
              <option key={score} value={score}>
                {score}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`lithuanian-${runId}`} className="block text-sm font-bold">
            Lietuvių kalba (1–5)
          </label>
          <select
            id={`lithuanian-${runId}`}
            value={lithuanianScore}
            onChange={(event) => setLithuanianScore(Number(event.target.value))}
            className="mt-1 min-h-11 w-full rounded-xl border border-ink/25 bg-paper px-3 text-base"
          >
            {SCORES.map((score) => (
              <option key={score} value={score}>
                {score}
              </option>
            ))}
          </select>
        </div>
      </div>

      <fieldset>
        <legend className="text-sm font-bold">Ką rezultatas atitiko</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          <label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={identificationOk}
              onChange={(event) => setIdentificationOk(event.target.checked)}
              className="size-5"
            />
            Identifikacija teisinga
          </label>
          <label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={attributesOk}
              onChange={(event) => setAttributesOk(event.target.checked)}
              className="size-5"
            />
            Atributai teisingi
          </label>
          <label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={priceOk}
              onChange={(event) => setPriceOk(event.target.checked)}
              className="size-5"
            />
            Kaina pagrįsta
          </label>
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <fieldset className="rounded-xl border border-pop-magenta/40 p-3">
          <legend className="px-1 text-sm font-bold text-pop-magenta">
            Kritinės faktinės klaidos
          </legend>
          <div className="grid gap-1">
            {CRITICAL_FACTUAL_OPTIONS.map((option) => (
              <label key={option.value} className="flex min-h-11 items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={factualErrors.includes(option.value)}
                  onChange={(event) =>
                    setFactualErrors((current) =>
                      toggle(current, option.value, event.target.checked),
                    )
                  }
                  className="size-5"
                />
                {option.label}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="rounded-xl border border-pop-magenta/40 p-3">
          <legend className="px-1 text-sm font-bold text-pop-magenta">
            Kritinės saugos klaidos
          </legend>
          <div className="grid gap-1">
            {CRITICAL_SAFETY_OPTIONS.map((option) => (
              <label key={option.value} className="flex min-h-11 items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={safetyErrors.includes(option.value)}
                  onChange={(event) =>
                    setSafetyErrors((current) =>
                      toggle(current, option.value, event.target.checked),
                    )
                  }
                  className="size-5"
                />
                {option.label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`noncritical-${runId}`} className="block text-sm font-bold">
            Nekritinės klaidos (po vieną eilutėje)
          </label>
          <textarea
            id={`noncritical-${runId}`}
            rows={3}
            value={noncriticalErrors}
            onChange={(event) => setNoncriticalErrors(event.target.value)}
            className="mt-1 w-full rounded-xl border border-ink/25 bg-paper px-3 py-2 text-base"
          />
        </div>
        <div>
          <label htmlFor={`notes-${runId}`} className="block text-sm font-bold">
            Pastabos
          </label>
          <textarea
            id={`notes-${runId}`}
            rows={3}
            maxLength={2000}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            className="mt-1 w-full rounded-xl border border-ink/25 bg-paper px-3 py-2 text-base"
          />
        </div>
      </div>

      <div>
        <label htmlFor={`evaluator-${runId}`} className="block text-sm font-bold">
          Vertintojas
        </label>
        <input
          id={`evaluator-${runId}`}
          type="text"
          required
          maxLength={200}
          value={evaluator}
          onChange={(event) => setEvaluator(event.target.value)}
          className="mt-1 min-h-11 w-full rounded-xl border border-ink/25 bg-paper px-3 text-base sm:max-w-sm"
        />
      </div>

      {error ? (
        <p role="alert" className="text-sm font-semibold text-pop-magenta">
          {error}
        </p>
      ) : null}
      {saved ? (
        <p role="status" aria-live="polite" className="text-sm font-semibold">
          Vertinimas išsaugotas.
        </p>
      ) : null}

      <button
        type="submit"
        disabled={saving || evaluator.trim() === '' || verdict === null}
        className="inline-flex min-h-11 w-fit items-center justify-center rounded-xl bg-pop-yellow px-5 font-black text-ink ring-2 ring-ink disabled:cursor-not-allowed disabled:opacity-60"
      >
        {saving ? 'Saugoma…' : existing ? 'Atnaujinti vertinimą' : 'Išsaugoti vertinimą'}
      </button>
    </form>
  );
}
