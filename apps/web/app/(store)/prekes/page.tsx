import type { Metadata } from 'next';
import type { StoreProductSummary } from '@bigsale/contracts';
import Link from 'next/link';
import { ProductCard } from '../../../components/store/product-card';
import { SearchIcon } from '../../../components/store/icons';
import { fetchStoreProducts } from '../../../lib/store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Visos prekės',
  description: 'BigSale katalogas – visos šiuo metu parduodamos prekės.',
};

type CatalogSearchParams = {
  q?: string;
  sort?: string;
};

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<CatalogSearchParams>;
}) {
  const params = await searchParams;
  const q = first(params.q)?.trim() ?? '';
  const sort = first(params.sort) ?? 'newest';

  let products: StoreProductSummary[] = [];
  let unavailable = false;
  try {
    products = await fetchStoreProducts(100, q || undefined);
  } catch {
    unavailable = true;
  }

  if (sort === 'price-asc') {
    products = [...products].sort((a, b) => a.priceCents - b.priceCents);
  } else if (sort === 'price-desc') {
    products = [...products].sort((a, b) => b.priceCents - a.priceCents);
  }

  return (
    <>
      <nav className="breadcrumbs" aria-label="Naršymo kelias">
        <Link href="/">Pradžia</Link>
        <span aria-hidden="true">/</span>
        <span>Visos prekės</span>
      </nav>

      <header className="page-head">
        <div>
          <p className="eyebrow">Katalogas</p>
          <h1>Visos prekės</h1>
          <p>Sąžiningai aprašytos prekės iš vieno pardavėjo sandėlio.</p>
        </div>
      </header>

      <form className="catalog-tools" action="/prekes" method="get" role="search">
        <div className="catalog-search">
          <SearchIcon />
          <label className="sr-only" htmlFor="catalog-q">
            Ieškoti prekių
          </label>
          <input
            id="catalog-q"
            name="q"
            type="search"
            placeholder="Ieškoti pagal pavadinimą, kategoriją ar aprašymą"
            defaultValue={q}
            autoComplete="off"
          />
        </div>
        <label className="catalog-sort">
          <span>Rūšiuoti</span>
          <select name="sort" defaultValue={sort}>
            <option value="newest">Naujausios</option>
            <option value="price-asc">Kaina ↑</option>
            <option value="price-desc">Kaina ↓</option>
          </select>
        </label>
        <button className="btn btn-primary" type="submit">
          Ieškoti
        </button>
      </form>

      <div className="catalog-result" role="status" aria-live="polite">
        <span>
          Rasta <strong>{products.length}</strong>{' '}
          {products.length === 1 ? 'prekė' : 'prekės'}
          {q ? ` pagal „${q}“` : ''}
        </span>
        {q ? (
          <Link href="/prekes" className="chip">
            Išvalyti paiešką
          </Link>
        ) : null}
      </div>

      {unavailable ? (
        <div className="empty-state">
          <h2>Katalogas laikinai nepasiekiamas</h2>
          <p>Bandykite atnaujinti puslapį po akimirkos.</p>
        </div>
      ) : products.length === 0 ? (
        <div className="empty-state">
          <h2>{q ? 'Nieko neradome' : 'Prekių dar nėra'}</h2>
          <p>
            {q
              ? 'Pabandykite kitą žodį arba peržiūrėkite visą katalogą.'
              : 'Parduotuvė ruošiama. Pirmosios prekės atsiras čia automatiškai.'}
          </p>
          <Link className="btn btn-primary" href="/prekes">
            Visos prekės
          </Link>
        </div>
      ) : (
        <ul className="product-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </ul>
      )}
    </>
  );
}
