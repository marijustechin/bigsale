'use client';

import { readErrorResponse } from '@bigsale/contracts/client';
import type { LabCandidate, LabItemDetail } from '@bigsale/contracts';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { conditionLabel, formatDateTime } from '../../../../lib/labels';

function candidateLabel(candidate: LabCandidate): string {
  const parts = [`#${candidate.intakeItemId.slice(0, 8)}`, `${candidate.photoCount} nuotr.`];
  if (candidate.barcode) {
    parts.push(`barkodas ${candidate.barcode}`);
  }
  parts.push(conditionLabel(candidate.condition));
  return parts.join(' · ');
}

export function NewExperiment({ candidates }: { candidates: LabCandidate[] }) {
  const router = useRouter();
  const [intakeItemId, setIntakeItemId] = useState(candidates[0]?.intakeItemId ?? '');
  const [category, setCategory] = useState('');
  const [titleHint, setTitleHint] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (candidates.length === 0) {
    return (
      <section
        aria-labelledby="new-experiment-heading"
        className="rounded-2xl border border-ink/15 bg-white p-5"
      >
        <h2 id="new-experiment-heading" className="text-lg font-black">
          Nauja prekė AI apdorojimui
        </h2>
        <p className="mt-2 text-base text-ink/70">
          Nėra paruoštų prekių. Pirmiausia įkelkite prekę per „Pridėti prekę“ ir palaukite, kol
          nuotraukos bus apdorotos.
        </p>
      </section>
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (saving) {
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const response = await fetch('/api/admin/lab/items', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          intakeItemId,
          category,
          titleHint: titleHint.trim() === '' ? null : titleHint.trim(),
        }),
      });
      if (response.status === 401) {
        window.location.assign('/admin/login?returnUrl=/admin/lab');
        return;
      }
      if (!response.ok) {
        const parsed = readErrorResponse(await response.json());
        setError(parsed ? parsed.error.message : 'Nepavyko sukurti eksperimento.');
        return;
      }
      const created = (await response.json()) as LabItemDetail;
      router.push(`/admin/lab/items/${created.id}`);
    } catch {
      setError('Nepavyko sukurti eksperimento. Patikrinkite ryšį.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section
      aria-labelledby="new-experiment-heading"
      className="rounded-2xl border border-ink/15 bg-white p-5"
    >
      <h2 id="new-experiment-heading" className="text-lg font-black">
        Nauja prekė AI apdorojimui
      </h2>
      <p className="mt-1 text-sm text-ink/70">
        Pasirinkite jau įkeltą ir paruoštą prekę. Nuotraukos nenaudojamos dukart – apdorojimas dirba
        su tomis pačiomis BS-003 nuotraukomis.
      </p>

      <form onSubmit={(event) => void submit(event)} className="mt-4 grid gap-4">
        <div>
          <label htmlFor="lab-intake" className="block text-sm font-bold">
            Prekė
          </label>
          <select
            id="lab-intake"
            value={intakeItemId}
            onChange={(event) => setIntakeItemId(event.target.value)}
            className="mt-1 min-h-11 w-full rounded-xl border border-ink/25 bg-paper px-3 text-base"
          >
            {candidates.map((candidate) => (
              <option key={candidate.intakeItemId} value={candidate.intakeItemId}>
                {candidateLabel(candidate)}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-ink/60">
            Įkelta:{' '}
            {formatDateTime(
              (candidates.find((candidate) => candidate.intakeItemId === intakeItemId) ??
                candidates[0])?.createdAt ?? new Date().toISOString(),
            )}
          </p>
        </div>

        <div>
          <label htmlFor="lab-category" className="block text-sm font-bold">
            Užrašas sąraše (neprivaloma)
          </label>
          <input
            id="lab-category"
            type="text"
            maxLength={100}
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            placeholder="pvz. virtuvės reikmenys"
            className="mt-1 min-h-11 w-full rounded-xl border border-ink/25 bg-paper px-3 text-base"
          />
          <p className="mt-1 text-xs text-ink/60">
            Laisvas tekstas. Kategoriją pasiūlys AI, čia – tik žmogaus užrašas sąrašui.
          </p>
        </div>

        <div>
          <label htmlFor="lab-title-hint" className="block text-sm font-bold">
            Užrašas (neprivaloma)
          </label>
          <input
            id="lab-title-hint"
            type="text"
            maxLength={200}
            value={titleHint}
            onChange={(event) => setTitleHint(event.target.value)}
            className="mt-1 min-h-11 w-full rounded-xl border border-ink/25 bg-paper px-3 text-base"
          />
          <p className="mt-1 text-xs text-ink/60">
            Žmogaus užrašas, į AI nepatenka ir nenaudojamas kaip faktas.
          </p>
        </div>

        {error ? (
          <p role="alert" className="text-sm font-semibold text-pop-magenta">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-pop-yellow px-5 font-black text-ink ring-2 ring-ink disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? 'Kuriama…' : 'Pridėti į AI apdorojimą'}
        </button>
      </form>
    </section>
  );
}
