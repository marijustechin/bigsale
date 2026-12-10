'use client';

import {
  formatCentsToEuros,
  readErrorResponse,
  readItemDetail,
} from '@bigsale/contracts/client';
import type { ItemDetail } from '@bigsale/contracts';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { StatusBadge } from '../../../../../components/status-badge';
import {
  conditionLabel,
  formatDateTime,
  STATUS_LABELS,
} from '../../../../../lib/labels';

const POLL_INTERVAL_MS = 2500;

function statusSummary(item: ItemDetail): string {
  switch (item.status) {
    case 'processing':
      return 'Nuotraukos apdorojamos fone. Būsena atsinaujins automatiškai.';
    case 'ready':
      return 'Prekė paruošta. Nuotraukos apdorotos ir saugiai išsaugotos.';
    case 'needs_attention':
      return 'Vienos ar kelių nuotraukų apdoroti nepavyko. Bandykite dar kartą.';
  }
}

export function ItemDetailView({ initialItem }: { initialItem: ItemDetail }) {
  const [item, setItem] = useState(initialItem);
  const [retrying, setRetrying] = useState(false);
  const [retryError, setRetryError] = useState<string | null>(null);

  const hasProcessing = item.status === 'processing';
  const hasFailedPhoto = item.photos.some((photo) => photo.status === 'failed');

  useEffect(() => {
    if (!hasProcessing) {
      return;
    }

    let cancelled = false;
    const interval = setInterval(async () => {
      try {
        const response = await fetch(`/api/admin/items/${item.id}`, { cache: 'no-store' });
        if (response.status === 401) {
          window.location.assign(`/admin/login?returnUrl=/admin/items/${item.id}`);
          return;
        }
        if (!response.ok) {
          return;
        }
        const parsed = readItemDetail(await response.json());
        if (!cancelled && parsed) {
          setItem(parsed);
        }
      } catch {
        // Retried on the next tick.
      }
    }, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [hasProcessing, item.id]);

  async function retry(): Promise<void> {
    if (retrying) {
      return;
    }
    setRetrying(true);
    setRetryError(null);
    try {
      const response = await fetch(`/api/admin/items/${item.id}/retry`, { method: 'POST' });
      if (response.status === 401) {
        window.location.assign(`/admin/login?returnUrl=/admin/items/${item.id}`);
        return;
      }
      if (!response.ok) {
        const parsed = readErrorResponse(await response.json());
        setRetryError(
          parsed ? parsed.error.message : 'Nepavyko paleisti pakartotinio apdorojimo.',
        );
        return;
      }
      setItem((current) => ({ ...current, status: 'processing' }));
    } catch {
      setRetryError('Nepavyko paleisti pakartotinio apdorojimo. Patikrinkite ryšį.');
    } finally {
      setRetrying(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-pop-magenta">
            Prekės būsena
          </p>
          <h1 className="mt-1 text-3xl font-black tracking-tight">
            Prekė {item.id.slice(0, 8)}
          </h1>
        </div>
        <Link
          href="/admin"
          className="inline-flex min-h-11 items-center font-bold underline decoration-2 underline-offset-4"
        >
          Grįžti į sąrašą
        </Link>
      </div>

      <section
        aria-labelledby="status-heading"
        className="rounded-2xl border border-ink/15 bg-white p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="status-heading" className="text-lg font-black">
            Būsena
          </h2>
          <StatusBadge status={item.status} />
        </div>
        <p className="mt-2 text-base text-ink/70">{statusSummary(item)}</p>
        <p role="status" aria-live="polite" className="sr-only">
          {STATUS_LABELS[item.status]}
        </p>

        {item.status === 'needs_attention' || hasFailedPhoto ? (
          <button
            type="button"
            onClick={() => void retry()}
            disabled={retrying}
            className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-pop-yellow px-5 font-black text-ink ring-2 ring-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            {retrying ? 'Bandoma…' : 'Bandyti dar kartą'}
          </button>
        ) : null}

        {retryError ? (
          <p role="alert" className="mt-3 text-sm font-semibold text-pop-magenta">
            {retryError}
          </p>
        ) : null}

        <dl className="mt-4 grid gap-2 text-sm text-ink/70 sm:grid-cols-2">
          <div>
            <dt className="font-bold text-ink">Įkelta</dt>
            <dd>{formatDateTime(item.createdAt)}</dd>
          </div>
          <div>
            <dt className="font-bold text-ink">Atnaujinta</dt>
            <dd>{formatDateTime(item.updatedAt)}</dd>
          </div>
        </dl>
      </section>

      <section
        aria-labelledby="photos-heading"
        className="rounded-2xl border border-ink/15 bg-white p-5"
      >
        <h2 id="photos-heading" className="text-lg font-black">
          Nuotraukos ({item.photos.length})
        </h2>
        <p className="mt-1 text-sm text-ink/70">
          Pirmoji nuotrauka yra pagrindinė. Nuotraukos saugomos privačiai ir prieinamos tik
          prisijungus.
        </p>

        {item.photos.length === 0 ? (
          <p className="mt-4 text-base text-ink/70">Nuotraukų nėra.</p>
        ) : (
          <ol className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {item.photos.map((photo, index) => (
              <li
                key={photo.id}
                className="overflow-hidden rounded-xl border border-ink/15 bg-paper"
              >
                {photo.status === 'ready' ? (
                  <a
                    href={`/api/admin/items/${item.id}/photos/${photo.id}/main`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Atidaryti nuotrauką ${index + 1} didesniu formatu`}
                    className="block"
                  >
                    <span className="relative block aspect-square">
                      <Image
                        src={`/api/admin/items/${item.id}/photos/${photo.id}/thumb`}
                        alt={`Prekės nuotrauka ${index + 1}`}
                        fill
                        unoptimized
                        priority={index === 0}
                        sizes="(max-width: 640px) 45vw, 30vw"
                        className="object-cover"
                      />
                    </span>
                  </a>
                ) : (
                  <div className="grid aspect-square place-items-center bg-ink/5 p-2 text-center text-sm font-semibold text-ink/60">
                    {photo.status === 'failed' ? 'Nepavyko apdoroti' : 'Apdorojama…'}
                  </div>
                )}
                <div className="p-2">
                  <p className="text-xs font-bold text-ink/70">Nuotrauka {index + 1}</p>
                  <p className="text-xs text-ink/60">
                    {photo.status === 'ready' && photo.width && photo.height
                      ? `${photo.width} × ${photo.height}`
                      : photo.status === 'failed'
                        ? 'Bandykite dar kartą'
                        : 'Laukiama'}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section
        aria-labelledby="details-heading"
        className="rounded-2xl border border-ink/15 bg-white p-5"
      >
        <h2 id="details-heading" className="text-lg font-black">
          Papildoma informacija
        </h2>
        <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-bold">Barkodas</dt>
            <dd className="text-ink/70">{item.barcode ?? 'Nenurodyta'}</dd>
          </div>
          <div>
            <dt className="font-bold">Būklė</dt>
            <dd className="text-ink/70">{conditionLabel(item.condition)}</dd>
          </div>
          <div>
            <dt className="font-bold">Savikaina</dt>
            <dd className="text-ink/70">
              {item.costCents === null ? 'Nenurodyta' : `${formatCentsToEuros(item.costCents)} €`}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="font-bold">Fizinio patikrinimo pastaba</dt>
            <dd className="whitespace-pre-line text-ink/70">
              {item.physicalCheck ?? 'Nenurodyta'}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
