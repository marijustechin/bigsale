'use client';

import { readErrorResponse } from '@bigsale/contracts/client';
import type { ProductStatus } from '@bigsale/contracts';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function ProductStatusActions({
  id,
  status,
}: {
  id: string;
  status: ProductStatus;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function change(target: ProductStatus): Promise<void> {
    if (busy) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/products/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ status: target }),
      });
      if (response.status === 401) {
        window.location.assign(`/admin/login?returnUrl=/admin/products`);
        return;
      }
      if (!response.ok) {
        const parsed = readErrorResponse(await response.json());
        setError(parsed ? parsed.error.message : 'Nepavyko pakeisti būsenos.');
        return;
      }
      router.refresh();
    } catch {
      setError('Nepavyko pakeisti būsenos. Patikrinkite ryšį.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {status === 'published' ? (
        <button
          type="button"
          onClick={() => void change('hidden')}
          disabled={busy}
          className="inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-ink bg-white px-3 text-sm font-bold disabled:opacity-50"
        >
          {busy ? 'Slepiama…' : 'Slėpti'}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => void change('published')}
          disabled={busy}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-pop-yellow px-3 text-sm font-black text-ink ring-2 ring-ink disabled:opacity-50"
        >
          {busy ? 'Publikuojama…' : 'Paskelbti'}
        </button>
      )}
      {error ? (
        <p role="alert" className="mt-2 max-w-xs text-xs font-semibold text-pop-magenta">
          {error}
        </p>
      ) : null}
    </div>
  );
}
