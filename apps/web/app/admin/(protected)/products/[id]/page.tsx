import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProductEditForm } from '../../../../../components/admin/product-edit-form';
import { fetchAdminProduct } from '../../../../../lib/admin-products';
import { requireAdminSession } from '../../../../../lib/session';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Redaguoti prekę',
};

export default async function AdminProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireAdminSession(`/admin/products/${id}`);
  const product = await fetchAdminProduct(session.cookieHeader, id);
  if (!product) {
    notFound();
  }

  return (
    <main id="turinys" className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      <Link
        href="/admin/products"
        className="inline-flex min-h-11 items-center font-bold underline decoration-2 underline-offset-4"
      >
        ← Grįžti į katalogą
      </Link>
      <div className="mt-4">
        <ProductEditForm product={product} />
      </div>
    </main>
  );
}
