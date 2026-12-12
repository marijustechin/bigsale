'use client';

import Image from 'next/image';
import { useState } from 'react';

export function AdminItemThumb({
  itemId,
  photoId,
}: {
  itemId: string;
  photoId: string | null | undefined;
}) {
  const [failed, setFailed] = useState(false);

  if (!photoId || failed) {
    return (
      <span className="grid h-full place-items-center text-xs text-ink/40" aria-hidden="true">
        —
      </span>
    );
  }

  return (
    <Image
      src={`/api/admin/items/${itemId}/photos/${photoId}/thumb`}
      alt=""
      fill
      unoptimized
      sizes="56px"
      className="object-cover"
      onError={() => setFailed(true)}
    />
  );
}
