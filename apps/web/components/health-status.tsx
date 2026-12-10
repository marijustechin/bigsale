'use client';

import { useEffect, useState } from 'react';

interface HealthPayload {
  status: 'ok';
  db: 'ok' | 'fail';
  version: string;
  timestamp: string;
}

type HealthState =
  | { kind: 'loading' }
  | { kind: 'ok'; health: HealthPayload }
  | { kind: 'error'; message: string };

const DB_LABEL: Record<HealthPayload['db'], string> = {
  ok: 'Veikia',
  fail: 'Nepasiekiama',
};

function isHealthPayload(value: unknown): value is HealthPayload {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    candidate.status === 'ok' &&
    (candidate.db === 'ok' || candidate.db === 'fail') &&
    typeof candidate.version === 'string' &&
    typeof candidate.timestamp === 'string'
  );
}

function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) {
    return 'Nežinoma';
  }
  return new Intl.DateTimeFormat('lt-LT', {
    dateStyle: 'short',
    timeStyle: 'medium',
    timeZone: 'Europe/Vilnius',
  }).format(date);
}

/**
 * Health is fetched in the browser so the admin shell is not blocked by an
 * extra server-side API call (LCP budget).
 */
export function HealthStatus() {
  const [state, setState] = useState<HealthState>({ kind: 'loading' });

  useEffect(() => {
    let cancelled = false;

    async function load(): Promise<void> {
      try {
        const response = await fetch('/api/health', { cache: 'no-store' });
        if (!response.ok) {
          throw new Error(`API atsakė ${response.status}`);
        }
        const body: unknown = await response.json();
        if (!isHealthPayload(body)) {
          throw new Error('Netinkamas API atsakymo formatas');
        }
        if (!cancelled) {
          setState({ kind: 'ok', health: body });
        }
      } catch {
        if (!cancelled) {
          setState({ kind: 'error', message: 'API nepasiekiamas' });
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const apiOk = state.kind === 'ok';
  const dbOk = state.kind === 'ok' && state.health.db === 'ok';

  return (
    <section
      aria-labelledby="health-heading"
      className="rounded-2xl border border-ink/15 bg-white p-5"
    >
      <h2
        id="health-heading"
        className="text-sm font-bold uppercase tracking-[0.12em] text-ink/60"
      >
        Sistemos būsena
      </h2>

      <div role="status" aria-live="polite" className="mt-3">
        <dl className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sm font-medium">API</dt>
            <dd className="flex items-center gap-2 text-sm font-bold">
              <span
                aria-hidden
                className={`size-2 rounded-full ${apiOk ? 'bg-pop-blue' : 'bg-pop-magenta'}`}
              />
              {state.kind === 'loading' ? 'Tikrinama…' : apiOk ? 'Veikia' : 'Nepasiekiama'}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sm font-medium">Duomenų bazė</dt>
            <dd className="flex items-center gap-2 text-sm font-bold">
              <span
                aria-hidden
                className={`size-2 rounded-full ${dbOk ? 'bg-pop-blue' : 'bg-pop-magenta'}`}
              />
              {state.kind === 'ok'
                ? DB_LABEL[state.health.db]
                : state.kind === 'loading'
                  ? 'Tikrinama…'
                  : 'Nežinoma'}
            </dd>
          </div>
        </dl>
      </div>

      <p className="mt-3 text-xs text-ink/60">
        {state.kind === 'ok'
          ? `Versija ${state.health.version} · ${formatTimestamp(state.health.timestamp)}`
          : state.kind === 'error'
            ? state.message
            : 'Tikrinama…'}
      </p>

      <a
        href="/admin"
        className="mt-4 inline-flex min-h-11 items-center font-semibold text-ink underline decoration-pop-blue decoration-2 underline-offset-4"
      >
        Tikrinti dar kartą
      </a>
    </section>
  );
}
