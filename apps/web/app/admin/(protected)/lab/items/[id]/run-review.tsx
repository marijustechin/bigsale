'use client';

import { readErrorResponse } from '@bigsale/contracts/client';
import type { LabRun } from '@bigsale/contracts';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

const FEEDBACK_MAX = 4000;

export function RunReview({ run }: { run: LabRun }) {
  const router = useRouter();
  const [feedback, setFeedback] = useState(run.feedback ?? '');
  const [saving, setSaving] = useState<'accept' | 'note' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function save(accepted: boolean, kind: 'accept' | 'note'): Promise<void> {
    if (saving) {
      return;
    }
    setSaving(kind);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch(`/api/admin/lab/runs/${run.id}/review`, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          accepted,
          feedback: feedback.trim() === '' ? null : feedback.trim(),
        }),
      });
      if (response.status === 401) {
        window.location.assign(`/admin/login?returnUrl=/admin/lab/items/${run.expItemId}`);
        return;
      }
      if (!response.ok) {
        const parsed = readErrorResponse(await response.json());
        setError(parsed ? parsed.error.message : 'Nepavyko išsaugoti.');
        return;
      }
      setMessage(
        accepted
          ? 'Rezultatas priimtas.'
          : feedback.trim() === ''
            ? 'Priėmimas atšauktas.'
            : 'Pastaba išsaugota.',
      );
      router.refresh();
    } catch {
      setError('Nepavyko išsaugoti. Patikrinkite ryšį.');
    } finally {
      setSaving(null);
    }
  }

  const accepted = run.acceptedAt !== null;

  return (
    <div className="mt-4 rounded-xl border border-ink/15 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-base font-black">Sprendimas</h4>
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${
            accepted
              ? 'bg-pop-blue/15 text-ink ring-pop-blue/50'
              : 'bg-ink/10 text-ink ring-ink/30'
          }`}
        >
          {accepted ? 'Priimta' : 'Nepriimta'}
        </span>
      </div>
      <p className="mt-1 text-sm text-ink/70">
        Priimkite rezultatą arba palikite laisvą pastabą. Niekas nepublikuojama – įrašas lieka
        administravime.
      </p>

      <div className="mt-3">
        <label htmlFor={`feedback-${run.id}`} className="block text-sm font-bold">
          Pastaba (neprivaloma)
        </label>
        <textarea
          id={`feedback-${run.id}`}
          value={feedback}
          maxLength={FEEDBACK_MAX}
          rows={3}
          onChange={(event) => setFeedback(event.target.value)}
          className="mt-1 w-full rounded-xl border border-ink/25 bg-paper px-3 py-2 text-base"
          placeholder="pvz., kaina per maža, būklė įvertinta per gerai"
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => void save(true, 'accept')}
          disabled={saving !== null}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-pop-yellow px-5 font-black text-ink ring-2 ring-ink disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving === 'accept' ? 'Saugoma…' : accepted ? 'Priimta ✓' : 'Priimti'}
        </button>
        <button
          type="button"
          onClick={() => void save(false, 'note')}
          disabled={saving !== null}
          className="inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-ink px-5 font-bold disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving === 'note' ? 'Saugoma…' : 'Išsaugoti pastabą'}
        </button>
      </div>

      <p role="status" aria-live="polite" className="mt-2 text-sm font-semibold text-ink/80">
        {message ?? ''}
      </p>
      {error ? (
        <p role="alert" className="mt-2 text-sm font-semibold text-pop-magenta">
          {error}
        </p>
      ) : null}
    </div>
  );
}
