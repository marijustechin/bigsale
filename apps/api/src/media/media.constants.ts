/** Upload and processing limits for BS-003 (product contract §2.3). */
export const MAX_PHOTO_COUNT = 8;
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const MAX_REQUEST_BYTES = 60 * 1024 * 1024;
export const MIN_SHORT_SIDE = 320;
export const MAX_PIXELS = 40_000_000;

export const SUPPORTED_FORMATS = ['jpeg', 'png', 'webp'] as const;

export type SupportedFormat = (typeof SUPPORTED_FORMATS)[number];

export const MIME_BY_FORMAT: Record<SupportedFormat, string> = {
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

export const EXTENSION_BY_FORMAT: Record<SupportedFormat, string> = {
  jpeg: 'jpg',
  png: 'png',
  webp: 'webp',
};

/** Fields accepted by the single multipart create request. */
export const ITEM_FIELD_NAMES = ['barcode', 'condition', 'physicalCheck', 'costCents'] as const;

export type ItemFieldName = (typeof ITEM_FIELD_NAMES)[number];
