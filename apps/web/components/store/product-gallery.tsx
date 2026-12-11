'use client';

import type { ProductPhoto } from '@bigsale/contracts';
import Image from 'next/image';
import { useState } from 'react';
import { storePhotoUrl } from '../../lib/store-format';

export function ProductGallery({
  productId,
  title,
  photos,
}: {
  productId: string;
  title: string;
  photos: ProductPhoto[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = photos[activeIndex] ?? photos[0];

  if (!active) {
    return (
      <div className="pdp-media">
        <div className="pdp-main-photo">
          <span className="product-brand">Nuotraukų nėra</span>
        </div>
      </div>
    );
  }

  return (
    <div className="pdp-media">
      <div className="pdp-main-photo">
        <Image
          src={storePhotoUrl(productId, active.id, 'main')}
          alt={`${title} – nuotrauka ${activeIndex + 1}`}
          fill
          priority
          unoptimized
          sizes="(max-width: 900px) 100vw, 50vw"
        />
      </div>
      {photos.length > 1 ? (
        <div className="pdp-thumbs" role="group" aria-label="Prekės nuotraukos">
          {photos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              className={`pdp-thumb ${index === activeIndex ? 'is-active' : ''}`}
              aria-label={`Rodyti nuotrauką ${index + 1}`}
              aria-pressed={index === activeIndex}
              onClick={() => setActiveIndex(index)}
            >
              <Image
                src={storePhotoUrl(productId, photo.id, 'thumb')}
                alt=""
                width={62}
                height={74}
                unoptimized
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
