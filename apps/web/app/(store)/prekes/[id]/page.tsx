import { formatCentsToEuros } from '@bigsale/contracts/client';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CheckIcon } from '../../../../components/store/icons';
import { ProductGallery } from '../../../../components/store/product-gallery';
import { conditionLabel } from '../../../../lib/labels';
import { fetchStoreProduct } from '../../../../lib/store';
import { categoryName, categoryPath, conditionClass } from '../../../../lib/store-format';

export const dynamic = 'force-dynamic';

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await fetchStoreProduct(id).catch(() => null);
  if (!product) {
    return { title: 'Prekė nerasta' };
  }
  return {
    title: product.title,
    description: product.description.slice(0, 160),
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { id } = await params;
  const product = await fetchStoreProduct(id);
  if (!product) {
    notFound();
  }

  const crumbs = categoryPath(product.category);
  const conditionText = product.condition
    ? conditionLabel(product.condition)
    : 'Būklė aprašyta';
  const images = product.photos.map(
    (photo) => `/api/store/products/${product.id}/photos/${photo.id}/main`,
  );

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.description,
    category: product.category,
    image: images,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'EUR',
      price: (product.priceCents / 100).toFixed(2),
      availability: 'https://schema.org/InStock',
      itemCondition:
        product.condition === 'new'
          ? 'https://schema.org/NewCondition'
          : 'https://schema.org/UsedCondition',
    },
  }).replace(/</g, '\\u003c');

  return (
    <>
      <nav className="breadcrumbs" aria-label="Naršymo kelias">
        <Link href="/">Pradžia</Link>
        <span aria-hidden="true">/</span>
        <Link href={`/prekes?q=${encodeURIComponent(categoryName(product.category))}`}>
          {categoryName(product.category)}
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.title}</span>
      </nav>

      <article className="pdp">
        <ProductGallery productId={product.id} title={product.title} photos={product.photos} />

        <div className="pdp-body">
          <span className="pdp-brand">
            {crumbs.join(' · ')}
          </span>
          <h1>{product.title}</h1>

          <div className="pdp-price-row">
            <span className="pdp-price">{formatCentsToEuros(product.priceCents)} €</span>
            <span className={`condition ${conditionClass(product.condition)}`}>{conditionText}</span>
          </div>

          <p className="pdp-cta-note">
            Testinė parduotuvė: krepšelis, mokėjimai ir pristatymas bus įjungti kitame etape.
          </p>

          <p className="pdp-desc">{product.description}</p>

          {product.safetyWarnings.length > 0 ? (
            <section
              className="safety-warnings"
              aria-labelledby="safety-warnings-heading"
            >
              <h2 id="safety-warnings-heading">Saugos įspėjimai</h2>
              <ul>
                {product.safetyWarnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </section>
          ) : null}

          {product.attributes.length > 0 ? (
            <section aria-labelledby="features-heading">
              <h2 id="features-heading" className="sr-only">
                Charakteristikos
              </h2>
              <ul className="feature-list">
                {product.attributes.map((attribute) => (
                  <li key={`${attribute.name}-${attribute.value}`}>
                    <CheckIcon />
                    <span>
                      <strong>{attribute.name}:</strong> {attribute.value}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <details className="condition-details">
            <summary>
              <span>Būklė ir pastabos</span>
              <span className={`condition ${conditionClass(product.condition)}`}>{conditionText}</span>
            </summary>
            <div className="condition-body">
              <p>{product.conditionNote ?? 'Būklė įvertinta pagal nuotraukas.'}</p>
              <p className="pdp-note">
                Fiziniai testai neatlikti. Būklė įvertinta vizualiai pagal pateiktas nuotraukas.
              </p>
            </div>
          </details>

          <p className="pdp-note">
            14 d. grąžinimas · Sąžiningai aprašyta būklė · Vietinis pardavėjas
          </p>

          <Link className="btn btn-ghost" href="/prekes">
            Grįžti į katalogą
          </Link>
        </div>
      </article>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
    </>
  );
}
