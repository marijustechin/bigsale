'use client';

import { readItemsListResponse } from '@bigsale/contracts/client';
import type { ItemSummary } from '@bigsale/contracts';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { formatDateTime } from '../lib/labels';
import { AdminItemThumb } from './admin-item-thumb';
import { WorkflowBadge } from './workflow-badge';

const POLL_INTERVAL_MS = 2500;

function statusAnnouncement(items: ItemSummary[]): string {
  const processing = items.filter(
    (item) => item.workflowState === 'processing' || item.status === 'processing',
  ).length;
  const unpublished = items.filter(
    (item) => item.workflowState === 'unpublished',
  ).length;
  if (processing > 0) {
    return `Apdorojama ${processing} prek${processing === 1 ? 'ė' : 'ės'}.`;
  }
  if (unpublished > 0) {
    return `${unpublished} prek${unpublished === 1 ? 'ė' : 'ės'} nepaskelbta.`;
  }
  return 'Visos prekės paskelbtos.';
}

function itemLabel(item: ItemSummary): string {
  return item.title?.trim() || `Prekė ${item.id.slice(0, 8)}`;
}

export function ItemsList({ initialItems }: { initialItems: ItemSummary[] }) {
  const [items, setItems] = useState(initialItems);
  const hasProcessing = items.some(
    (item) => item.workflowState === 'processing' || item.status === 'processing',
  );

  useEffect(() => {
    if (!hasProcessing) {
      return;
    }

    let cancelled = false;
    const interval = setInterval(async () => {
      try {
        const response = await fetch('/api/admin/items?limit=20', { cache: 'no-store' });
        if (response.status === 401) {
          window.location.assign('/admin/login?returnUrl=/admin');
          return;
        }
        if (!response.ok) {
          return;
        }
        const parsed = readItemsListResponse(await response.json());
        if (!cancelled && parsed) {
          setItems(parsed.items);
        }
      } catch {
        // A transient network error is retried on the next tick.
      }
    }, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [hasProcessing]);

  return (
    <section aria-labelledby="latest-heading" className="rounded-2xl border border-ink/15 bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="latest-heading" className="text-lg font-black tracking-tight">
          Naujausios prekės
        </h2>
        <p className="text-sm text-ink/60">{items.length} iš 20</p>
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {statusAnnouncement(items)}
      </p>

      {items.length === 0 ? (
        <p className="mt-4 rounded-xl bg-paper p-4 text-base text-ink/70">
          Dar nėra įkeltų prekių. Pradėkite nuo „Pridėti prekę“.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-ink/10">
          {items.map((item) => {
            const workflow = item.workflowState ?? 'unpublished';
            const message =
              item.workflowMessage ??
              (item.status === 'processing' ? 'Nuotraukos apdorojamos.' : 'Būsena nežinoma.');
            return (
              <li key={item.id}>
                <Link
                  href={`/admin/items/${item.id}`}
                  className="flex min-h-16 items-center gap-3 rounded-lg px-1 py-3 hover:bg-paper"
                >
                  <span className="relative block size-14 shrink-0 overflow-hidden rounded-lg bg-ink/5">
                    {item.primaryPhotoId ? (
                      <AdminItemThumb itemId={item.id} photoId={item.primaryPhotoId} />
                    ) : (
                      <span className="grid h-full place-items-center text-xs text-ink/40">
                        —
                      </span>
                    )}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{itemLabel(item)}</span>
                    <span className="mt-0.5 block text-sm text-ink/60">
                      {item.photoCount} nuotr. · {formatDateTime(item.createdAt)}
                    </span>
                    <span className="mt-1 block text-xs font-medium text-ink/60">
                      {message}
                    </span>
                  </span>

                  <WorkflowBadge state={workflow} />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
