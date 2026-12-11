'use client';

import { readErrorResponse } from '@bigsale/contracts/client';
import type { ExperimentMode } from '@bigsale/contracts';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

const REFRESH_DELAY_MS = 900;
const POLL_INTERVAL_MS = 2000;

type BusyState = ExperimentMode | 'all' | null;

export function RunControls({
  expItemId,
  locked,
  pending,
}: {
  expItemId: string;
  locked: boolean;
  /** True while any run is queued or running; drives the automatic refresh. */
  pending: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<BusyState>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!pending) {
      return;
    }
    const interval = window.setInterval(() => router.refresh(), POLL_INTERVAL_MS);
    return () => window.clearInterval(interval);
  }, [pending, router]);

  async function start(modes: ExperimentMode[], label: string): Promise<void> {
    if (busy) {
      return;
    }
    setBusy(modes.length === 3 ? 'all' : modes[0] ?? null);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch(`/api/admin/lab/items/${expItemId}/runs`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ modes }),
      });
      if (response.status === 401) {
        window.location.assign(`/admin/login?returnUrl=/admin/lab/items/${expItemId}`);
        return;
      }
      if (!response.ok) {
        const parsed = readErrorResponse(await response.json());
        setError(parsed ? parsed.error.message : 'Nepavyko paleisti.');
        return;
      }
      setMessage(`${label}: paleista. Rezultatas atsinaujins automatiškai.`);
      window.setTimeout(() => router.refresh(), REFRESH_DELAY_MS);
    } catch {
      setError('Nepavyko paleisti. Patikrinkite ryšį.');
    } finally {
      setBusy(null);
    }
  }

  const disabled = !locked || busy !== null;

  return (
    <div className="mt-3">
      <div className="flex flex-wrap gap-2">
        {(['A', 'B', 'C'] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => void start([mode], `Režimas ${mode}`)}
            disabled={disabled}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-ink px-4 font-black disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy === mode ? 'Paleidžiama…' : `Režimas ${mode}`}
          </button>
        ))}
        <button
          type="button"
          onClick={() => void start(['A', 'B', 'C'], 'Visi režimai')}
          disabled={disabled}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-pop-yellow px-4 font-black text-ink ring-2 ring-ink disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy === 'all' ? 'Paleidžiama…' : 'Paleisti visus tris'}
        </button>
        <button
          type="button"
          onClick={() => router.refresh()}
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-ink/25 px-4 font-bold disabled:cursor-not-allowed disabled:opacity-60"
        >
          Atnaujinti būseną
        </button>
      </div>

      {!locked ? (
        <p className="mt-2 text-sm font-semibold text-ink/70">
          Paleidimas galimas tik užrakinus etaloną.
        </p>
      ) : null}

      {pending ? (
        <p className="mt-2 text-sm font-semibold text-ink/80">
          Vykdoma – būsena atsinaujina automatiškai.
        </p>
      ) : null}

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
