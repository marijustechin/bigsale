'use client';

import { readItemsListResponse } from '@bigsale/contracts/client';
import type { ItemSummary } from '@bigsale/contracts';
import { useEffect, useState } from 'react';
import { ItemsList } from './items-list';

function ItemsSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Naujausios prekės"
      className="rounded-2xl border border-ink/15 bg-white p-5"
    >
      <div className="h-6 w-48 animate-pulse rounded bg-ink/10" />
      <div className="mt-4 h-14 rounded-xl bg-ink/5" />
      <div className="mt-2 h-14 rounded-xl bg-ink/5" />
    </section>
  );
}

/**
 * Loads the latest items after hydration so the dashboard hero is not blocked
 * by a server-side data fetch (LCP budget). Polling for processing items is
 * handled by ItemsList.
 */
export function ItemsPanel() {
  const [items, setItems] = useState<ItemSummary[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load(): Promise<void> {
      try {
        const response = await fetch('/api/admin/items?limit=20', { cache: 'no-store' });
        if (response.status === 401) {
          window.location.assign('/admin/login?returnUrl=/admin');
          return;
        }
        if (!response.ok) {
          if (!cancelled) {
            setFailed(true);
          }
          return;
        }
        const parsed = readItemsListResponse(await response.json());
        if (!cancelled) {
          if (parsed) {
            setItems(parsed.items);
          } else {
            setFailed(true);
          }
        }
      } catch {
        if (!cancelled) {
          setFailed(true);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (failed) {
    return (
      <div role="alert" className="rounded-2xl border border-pop-magenta/40 bg-white p-5">
        <h2 className="text-lg font-black">Nepavyko gauti prekių sąrašo</h2>
        <p className="mt-2 text-base text-ink/70">
          Patikrinkite ryšį ir atnaujinkite puslapį. Įkėlimas gali veikti ir be sąrašo.
        </p>
      </div>
    );
  }

  if (items === null) {
    return <ItemsSkeleton />;
  }

  return <ItemsList initialItems={items} />;
}
