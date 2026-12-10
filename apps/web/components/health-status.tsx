import { loadWebEnv } from '@bigsale/config';
import { HealthResponseSchema, type HealthResponse } from '@bigsale/contracts';

type HealthState =
  | { kind: 'ok'; health: HealthResponse }
  | { kind: 'error'; message: string };

const DB_LABEL: Record<HealthResponse['db'], string> = {
  ok: 'Veikia',
  fail: 'Nepasiekiama',
};

async function readHealth(): Promise<HealthState> {
  const { API_URL } = loadWebEnv();

  try {
    const response = await fetch(`${API_URL}/api/health`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    });

    if (!response.ok) {
      return { kind: 'error', message: `API atsakė ${response.status}` };
    }

    const parsed = HealthResponseSchema.safeParse(await response.json());
    if (!parsed.success) {
      return { kind: 'error', message: 'Netinkamas API atsakymo formatas' };
    }

    return { kind: 'ok', health: parsed.data };
  } catch {
    return { kind: 'error', message: 'API nepasiekiamas' };
  }
}

function formatTimestamp(timestamp: string): string {
  return new Intl.DateTimeFormat('lt-LT', {
    dateStyle: 'short',
    timeStyle: 'medium',
    timeZone: 'Europe/Vilnius',
  }).format(new Date(timestamp));
}

export async function HealthStatus() {
  const state = await readHealth();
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
              {apiOk ? 'Veikia' : 'Nepasiekiama'}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sm font-medium">Duomenų bazė</dt>
            <dd className="flex items-center gap-2 text-sm font-bold">
              <span
                aria-hidden
                className={`size-2 rounded-full ${dbOk ? 'bg-pop-blue' : 'bg-pop-magenta'}`}
              />
              {state.kind === 'ok' ? DB_LABEL[state.health.db] : 'Nežinoma'}
            </dd>
          </div>
        </dl>
      </div>

      <p className="mt-3 text-xs text-ink/60">
        {state.kind === 'ok'
          ? `Versija ${state.health.version} · ${formatTimestamp(state.health.timestamp)}`
          : state.message}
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
