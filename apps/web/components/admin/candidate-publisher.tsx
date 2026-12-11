'use client';

import { readErrorResponse } from '@bigsale/contracts/client';
import type { AdminProductCandidate } from '@bigsale/contracts';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function CandidatePublisher({ candidate }: { candidate: AdminProductCandidate }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState(false);

  async function create(): Promise<void> {
    if (busy) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const response = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ intakeItemId: candidate.intakeItemId }),
      });
      if (response.status === 401) {
        window.location.assign('/admin/login?returnUrl=/admin/products');
        return;
      }
      if (!response.ok) {
        const parsed = readErrorResponse(await response.json());
        setError(parsed ? parsed.error.message : 'Nepavyko sukurti prekės.');
        return;
      }
      setCreated(true);
      router.refresh();
    } catch {
      setError('Nepavyko sukurti prekės. Patikrinkite ryšį.');
    } finally {
      setBusy(false);
    }
  }

  if (created) {
    return (
      <p role="status" className="text-sm font-semibold text-ink/70">
        Prekė sukurta. Atnaujinkite sąrašą, jei jos dar nematote.
      </p>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => void create()}
        disabled={busy}
        className="inline-flex min-h-11 items-center justify-center rounded-xl bg-pop-yellow px-4 text-sm font-black text-ink ring-2 ring-ink disabled:opacity-50"
      >
        {busy ? 'Kuriama…' : candidate.publishable ? 'Paskelbti parduotuvėje' : 'Sukurti juodraštį'}
      </button>
      {!candidate.publishable ? (
        <p className="mt-2 max-w-md text-xs text-ink/60">
          Bus sukurtas juodraštis. Priežastys: {candidate.issues.join(' ')}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="mt-2 text-sm font-semibold text-pop-magenta">
          {error}
        </p>
      ) : null}
    </div>
  );
}
