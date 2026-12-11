import { formatCentsToEuros } from '@bigsale/contracts/client';
import type { StoreProductSummary } from '@bigsale/contracts';
import Image from 'next/image';
import Link from 'next/link';
import { ProductCard } from '../../components/store/product-card';
import { ArrowIcon } from '../../components/store/icons';
import { fetchStoreProducts } from '../../lib/store';
import { categoryName, storePhotoUrl } from '../../lib/store-format';

export const dynamic = 'force-dynamic';

function uniqueCategories(products: StoreProductSummary[]): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const product of products) {
    const name = categoryName(product.category);
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name, 'lt'));
}

export default async function HomePage() {
  let products: StoreProductSummary[] = [];
  let unavailable = false;
  try {
    products = await fetchStoreProducts(48);
  } catch {
    unavailable = true;
  }

  const categories = uniqueCategories(products);
  const featured = products[0];
  const featuredSecondary = products[1];

  return (
    <>
      <section className="hero" aria-labelledby="hero-heading">
        <div className="hero-copy">
          <p className="eyebrow">Internetinė išparduotuvė</p>
          <h1 id="hero-heading">
            Geros prekės.
            <br />
            <span className="mark">Mažos</span> kainos.
          </h1>
          <p className="hero-sub">
            Naujos, naudotos ir sandėlio likučių prekės. Sąžiningai aprašyta būklė, aiški kaina
            ir vienas atsakingas pardavėjas.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-primary" href="/prekes">
              Naršyti prekes <ArrowIcon />
            </Link>
            <Link className="btn btn-ghost" href="/#naujausios">
              Naujausios prekės
            </Link>
          </div>
          <ul className="hero-facts">
            <li>
              <strong>{products.length}</strong>
              <span>{products.length === 1 ? 'prekė' : 'prekės'}</span>
            </li>
            <li>
              <strong>{categories.length}</strong>
              <span>{categories.length === 1 ? 'kategorija' : 'kategorijos'}</span>
            </li>
            <li>
              <strong>1–3 d.</strong>
              <span>pristatymas</span>
            </li>
          </ul>
        </div>

        <div className="hero-promo">
          {featured ? (
            <>
              <div className="promo-card">
                <span className="promo-kicker">Naujausia prekė</span>
                <strong className="promo-title">{featured.title}</strong>
                <span className="promo-sub">{formatCentsToEuros(featured.priceCents)} €</span>
                <Link className="promo-link" href={`/prekes/${featured.id}`}>
                  Žiūrėti prekę <ArrowIcon />
                </Link>
              </div>
              {featured.primaryPhotoId ? (
                <figure className="promo-photo promo-photo-a">
                  <Image
                    src={storePhotoUrl(featured.id, featured.primaryPhotoId, 'main')}
                    alt={featured.title}
                    fill
                    priority
                    unoptimized
                    sizes="(max-width: 900px) 60vw, 30vw"
                  />
                </figure>
              ) : null}
              {featuredSecondary?.primaryPhotoId ? (
                <figure className="promo-photo promo-photo-b">
                  <Image
                    src={storePhotoUrl(
                      featuredSecondary.id,
                      featuredSecondary.primaryPhotoId,
                      'thumb',
                    )}
                    alt={featuredSecondary.title}
                    fill
                    unoptimized
                    sizes="15vw"
                  />
                </figure>
              ) : null}
            </>
          ) : (
            <div className="promo-card">
              <span className="promo-kicker">BigSale</span>
              <strong className="promo-title">Pirmoji prekė jau kelyje</strong>
              <span className="promo-sub">Parduotuvė ruošiama</span>
            </div>
          )}
        </div>
      </section>

      <section className="section" id="kategorijos" aria-labelledby="categories-heading">
        <div className="section-head">
          <div>
            <p className="eyebrow">Naršyk greičiau</p>
            <h2 id="categories-heading">Kategorijos</h2>
          </div>
          <Link href="/prekes">
            Visos prekės <ArrowIcon />
          </Link>
        </div>
        {categories.length > 0 ? (
          <div className="category-chips">
            {categories.map((category) => (
              <Link
                key={category.name}
                className="chip"
                href={`/prekes?q=${encodeURIComponent(category.name)}`}
              >
                {category.name}
                <span className="chip-count">{category.count}</span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="catalog-result">Kategorijų dar nėra.</p>
        )}
      </section>

      <section className="section" id="naujausios" aria-labelledby="new-heading">
        <div className="section-head">
          <div>
            <p className="eyebrow">Ką tik įkelta</p>
            <h2 id="new-heading">Naujausios prekės</h2>
          </div>
          <Link href="/prekes">
            Visos prekės <ArrowIcon />
          </Link>
        </div>

        {unavailable ? (
          <div className="empty-state">
            <h2>Parduotuvė laikinai nepasiekiama</h2>
            <p>Bandykite atnaujinti puslapį po akimirkos.</p>
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <h2>Prekių dar nėra</h2>
            <p>
              Parduotuvė ruošiama. Įkėlus pirmąsias nuotraukas, prekės atsiras čia automatiškai.
            </p>
            <Link className="btn btn-primary" href="/admin">
              Atidaryti administravimą
            </Link>
          </div>
        ) : (
          <ul className="product-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </ul>
        )}
      </section>

      <section className="trust" aria-label="Kodėl BigSale">
        <div className="trust-item">
          <span className="trust-icon">01</span>
          <h3>Sąžininga būklė</h3>
          <p>Būklė, defektai ir komplektacija – aiškiai, su nuotraukomis.</p>
        </div>
        <div className="trust-item">
          <span className="trust-icon">02</span>
          <h3>Vienas pardavėjas</h3>
          <p>Vienas krepšelis, vienas grąžinimas, viena atsakomybė.</p>
        </div>
        <div className="trust-item">
          <span className="trust-icon">03</span>
          <h3>Greitas pristatymas</h3>
          <p>Vietinis sandėlis, paštomatai ir kurjeris per 1–3 d.</p>
        </div>
        <div className="trust-item">
          <span className="trust-icon">04</span>
          <h3>14 d. grąžinimas</h3>
          <p>Nepatiko? Grąžink. Be klausimų, kaip ir turi būti.</p>
        </div>
      </section>
    </>
  );
}
