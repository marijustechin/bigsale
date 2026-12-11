'use client';

import { readErrorResponse } from '@bigsale/contracts/client';
import type { ExperimentMode } from '@bigsale/contracts';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

const REFRESH_DELAY_MS = 900;
const POLL_INTERVAL_MS = 2000;
/** A real AI call is capped at 120 s; stop polling instead of looping forever. */
const POLL_TIMEOUT_MS = 180_000;

type BusyState = 'ai' | 'legacy' | null;

export function RunControls({
  expItemId,
  pending,
}: {
  expItemId: string;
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
    const deadline = Date.now() + POLL_TIMEOUT_MS;
    const interval = window.setInterval(() => {
      if (Date.now() > deadline) {
        window.clearInterval(interval);
        return;
      }
      router.refresh();
    }, POLL_INTERVAL_MS);
    return () => window.clearInterval(interval);
  }, [pending, router]);

  async function start(modes: ExperimentMode[], kind: BusyState, label: string): Promise<void> {
    if (busy) {
      return;
    }
    setBusy(kind);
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

  return (
    <div className="mt-3">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => void start(['C'], 'ai', 'AI apdorojimas')}
          disabled={busy !== null}
          className="inline-flex min-h-12 items-center justify-center rounded-xl bg-pop-yellow px-6 text-base font-black text-ink ring-2 ring-ink disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy === 'ai' ? 'Apdorojama…' : 'Paleisti AI'}
        </button>
        <button
          type="button"
          onClick={() => router.refresh()}
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-ink/25 px-4 font-bold disabled:cursor-not-allowed disabled:opacity-60"
        >
          Atnaujinti būseną
        </button>
      </div>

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

      <details className="mt-4">
        <summary className="min-h-11 cursor-pointer text-sm font-bold">
          Palyginimo režimai A/B/C (neprivaloma)
        </summary>
        <p className="mt-2 text-sm text-ink/70">
          Režimai skiriasi tik tuo, kokie įvesties laukai siunčiami. Kiekvienas paleidimas yra
          atskiras mokamas kvietimas, todėl naudokite tik tyčia.
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {(['A', 'B', 'C'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => void start([mode], 'legacy', `Režimas ${mode}`)}
              disabled={busy !== null}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-ink px-4 font-bold disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy === 'legacy' ? 'Paleidžiama…' : `Režimas ${mode}`}
            </button>
          ))}
          <button
            type="button"
            onClick={() => void start(['A', 'B', 'C'], 'legacy', 'Visi režimai')}
            disabled={busy !== null}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-ink/25 px-4 font-bold disabled:cursor-not-allowed disabled:opacity-60"
          >
            Visi trys
          </button>
        </div>
      </details>
    </div>
  );
}
