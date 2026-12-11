import { formatCentsToEuros } from '@bigsale/contracts/client';
import type { StoreProductSummary } from '@bigsale/contracts';
import Image from 'next/image';
import Link from 'next/link';
import { conditionLabel } from '../../lib/labels';
import { categoryName, conditionClass, storePhotoUrl } from '../../lib/store-format';

export function ProductCard({ product }: { product: StoreProductSummary }) {
  const conditionText = product.condition
    ? conditionLabel(product.condition)
    : 'Būklė aprašyta';

  return (
    <li>
      <article className="product-card">
        <Link href={`/prekes/${product.id}`} className="product-card-link">
          <div className="product-media">
            {product.primaryPhotoId ? (
              <Image
                src={storePhotoUrl(product.id, product.primaryPhotoId, 'thumb')}
                alt={product.title}
                fill
                unoptimized
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
              />
            ) : (
              <span className="product-brand">Nėra nuotraukos</span>
            )}
            <span className={`condition ${conditionClass(product.condition)}`}>
              {conditionText}
            </span>
          </div>
          <div className="product-info">
            <span className="product-brand">{categoryName(product.category)}</span>
            <h3 className="product-name">{product.title}</h3>
            <div className="price-row">
              <span className="price">{formatCentsToEuros(product.priceCents)} €</span>
            </div>
          </div>
        </Link>
      </article>
    </li>
  );
}
