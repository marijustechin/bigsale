import { formatCentsToEuros } from '@bigsale/contracts/client';
import type { AdminProductCandidate, AdminProductSummary } from '@bigsale/contracts';
import type { Metadata } from 'next';
import Link from 'next/link';
import { CandidatePublisher } from '../../../../components/admin/candidate-publisher';
import { ProductStatusActions } from '../../../../components/admin/product-status-actions';
import { fetchAdminProductCandidates, fetchAdminProducts } from '../../../../lib/admin-products';
import { formatDateTime } from '../../../../lib/labels';
import { requireAdminSession } from '../../../../lib/session';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Katalogas',
};

const STATUS_LABELS: Record<AdminProductSummary['status'], string> = {
  draft: 'Juodraštis',
  published: 'Paskelbta',
  hidden: 'Paslėpta',
};

export default async function AdminProductsPage() {
  const session = await requireAdminSession('/admin/products');

  let products: AdminProductSummary[] = [];
  let candidates: AdminProductCandidate[] = [];
  let failed = false;
  try {
    [products, candidates] = await Promise.all([
      fetchAdminProducts(session.cookieHeader),
      fetchAdminProductCandidates(session.cookieHeader),
    ]);
  } catch {
    failed = true;
  }

  return (
    <main id="turinys" className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-pop-magenta">
            Prekių katalogas
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Katalogas</h1>
          <p className="mt-2 max-w-2xl text-base text-ink/70">
            Čia gyvena parduotuvės prekės. AI sukuria kortelę automatiškai; jūs koreguojate,
            paskelbiate arba paslepiate.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/items/new"
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-pop-yellow px-5 font-black text-ink ring-2 ring-ink"
          >
            Pridėti prekę
          </Link>
          <Link
            href="/"
            target="_blank"
            className="inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-ink bg-white px-5 font-bold"
          >
            Atidaryti parduotuvę
          </Link>
        </div>
      </div>

      {failed ? (
        <div role="alert" className="mt-6 rounded-2xl border border-pop-magenta/40 bg-white p-5">
          <h2 className="text-lg font-black">Nepavyko gauti katalogo</h2>
          <p className="mt-2 text-base text-ink/70">
            Patikrinkite ryšį ir atnaujinkite puslapį.
          </p>
        </div>
      ) : null}

      {candidates.length > 0 ? (
        <section aria-labelledby="candidates-heading" className="mt-7">
          <h2 id="candidates-heading" className="text-xl font-black tracking-tight">
            Paruošta publikuoti ({candidates.length})
          </h2>
          <p className="mt-1 text-sm text-ink/60">
            Prekės, kurios jau turi AI rezultatą, bet dar neturi katalogo įrašo.
          </p>
          <ul className="mt-4 space-y-3">
            {candidates.map((candidate) => (
              <li
                key={candidate.intakeItemId}
                className="rounded-2xl border border-ink/15 bg-white p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-base font-black">
                      {candidate.title ?? 'Prekė be pavadinimo'}
                    </p>
                    <p className="mt-1 text-sm text-ink/60">
                      {candidate.priceCents === null
                        ? 'Kaina nepasiūlyta'
                        : `${formatCentsToEuros(candidate.priceCents)} €`}{' '}
                      · {candidate.photoCount}{' '}
                      {candidate.photoCount === 1 ? 'nuotrauka' : 'nuotraukos'} ·{' '}
                      {formatDateTime(candidate.createdAt)}
                    </p>
                  </div>
                  <CandidatePublisher candidate={candidate} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="products-heading" className="mt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="products-heading" className="text-xl font-black tracking-tight">
            Prekės ({products.length})
          </h2>
          <p className="text-sm text-ink/60">Pakeitimai matomi parduotuvėje iškart.</p>
        </div>

        {products.length === 0 && !failed ? (
          <div className="mt-4 rounded-2xl border border-dashed border-ink/25 bg-white p-6">
            <p className="text-base font-bold">Kataloge dar nėra prekių.</p>
            <p className="mt-2 text-sm text-ink/65">
              Įkelkite nuotraukas per „Pridėti prekę“. Kai AI paruoš kortelę, prekė atsiras čia
              automatiškai.
            </p>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {products.map((product) => (
              <li
                key={product.id}
                className="rounded-2xl border border-ink/15 bg-white p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-lg font-black">{product.title}</p>
                    <p className="mt-1 text-sm text-ink/60">
                      {formatCentsToEuros(product.priceCents)} € · {product.category} ·{' '}
                      {product.photoCount}{' '}
                      {product.photoCount === 1 ? 'nuotrauka' : 'nuotraukos'} · atnaujinta{' '}
                      {formatDateTime(product.updatedAt)}
                    </p>
                    {product.publicationIssues.length > 0 ? (
                      <p className="mt-2 text-xs font-semibold text-pop-magenta">
                        Nepaskelbta: {product.publicationIssues.join(' ')}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-ink/20 px-3 py-1 text-xs font-bold">
                      {STATUS_LABELS[product.status]}
                    </span>
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-ink bg-white px-3 text-sm font-bold"
                    >
                      Redaguoti
                    </Link>
                    {product.status === 'published' ? (
                      <Link
                        href={`/prekes/${product.id}`}
                        target="_blank"
                        className="inline-flex min-h-11 items-center justify-center rounded-xl border border-ink/30 px-3 text-sm font-bold"
                      >
                        Peržiūrėti
                      </Link>
                    ) : null}
                    <ProductStatusActions id={product.id} status={product.status} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
