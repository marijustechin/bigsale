import { UuidSchema, type ItemDetail } from '@bigsale/contracts';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { fetchItem } from '../../../../../lib/items';
import { requireAdminSession } from '../../../../../lib/session';
import { ItemDetailView } from './item-detail-view';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Prekės būsena',
};

export default async function ItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const parsedId = UuidSchema.safeParse(id);
  if (!parsedId.success) {
    notFound();
  }

  const session = await requireAdminSession(`/admin/items/${id}`);

  let item: ItemDetail | null = null;
  let loadFailed = false;
  try {
    item = await fetchItem(session.cookieHeader, parsedId.data);
  } catch {
    loadFailed = true;
  }

  if (loadFailed) {
    return (
      <main id="turinys" className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
        <div role="alert" className="rounded-2xl border border-pop-magenta/40 bg-white p-5">
          <h1 className="text-2xl font-black">Nepavyko gauti prekės</h1>
          <p className="mt-2 text-base text-ink/70">
            Patikrinkite ryšį ir atnaujinkite puslapį.
          </p>
        </div>
      </main>
    );
  }

  if (!item) {
    notFound();
  }

  return (
    <main id="turinys" className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
      <ItemDetailView initialItem={item} />
    </main>
  );
}
