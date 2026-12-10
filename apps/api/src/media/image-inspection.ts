import { open } from 'node:fs/promises';
import sharp, { type Metadata } from 'sharp';
import {
  EXTENSION_BY_FORMAT,
  MAX_PIXELS,
  MIN_SHORT_SIDE,
  MIME_BY_FORMAT,
  SUPPORTED_FORMATS,
  type SupportedFormat,
} from './media.constants';

export type ImageInspectionErrorCode =
  | 'UNSUPPORTED'
  | 'HEIC'
  | 'ANIMATED'
  | 'CORRUPT'
  | 'TOO_SMALL'
  | 'TOO_LARGE';

export class ImageInspectionError extends Error {
  readonly code: ImageInspectionErrorCode;

  constructor(code: ImageInspectionErrorCode, message: string) {
    super(message);
    this.code = code;
  }
}

export interface ImageInspection {
  format: SupportedFormat;
  mimeType: string;
  extension: string;
  width: number;
  height: number;
}

const HEIC_BRANDS = new Set(['heic', 'heix', 'hevc', 'hevx', 'heim', 'heis', 'mif1', 'msf1']);

/** Detects HEIC/HEIF from the ISO-BMFF `ftyp` box even when sharp lacks libheif. */
async function isHeic(filePath: string): Promise<boolean> {
  const handle = await open(filePath, 'r');
  try {
    const header = Buffer.alloc(12);
    const { bytesRead } = await handle.read(header, 0, header.length, 0);
    if (bytesRead < 12 || header.toString('ascii', 4, 8) !== 'ftyp') {
      return false;
    }
    return HEIC_BRANDS.has(header.toString('ascii', 8, 12));
  } finally {
    await handle.close();
  }
}

/**
 * Applies the content rules to already-read sharp metadata. Kept pure so
 * animated / unsupported / resolution cases are unit-testable without real
 * files of every format.
 */
export function evaluateMetadata(metadata: Metadata): ImageInspection {
  const format = metadata.format;
  if (format === 'heif') {
    throw new ImageInspectionError(
      'HEIC',
      'HEIC/HEIF kol kas nepalaikomas. Pasirinkite JPEG, PNG arba WebP.',
    );
  }
  if (!format || !SUPPORTED_FORMATS.includes(format as SupportedFormat)) {
    throw new ImageInspectionError(
      'UNSUPPORTED',
      'Failo formatas nepalaikomas. Galimi: JPEG, PNG, WebP.',
    );
  }
  if ((metadata.pages ?? 1) > 1) {
    throw new ImageInspectionError('ANIMATED', 'Animuoti failai nepalaikomi.');
  }

  const width = metadata.width;
  const height = metadata.height;
  if (!width || !height) {
    throw new ImageInspectionError('CORRUPT', 'Nepavyko nustatyti nuotraukos dydžio.');
  }
  if (Math.min(width, height) < MIN_SHORT_SIDE) {
    throw new ImageInspectionError(
      'TOO_SMALL',
      `Nuotrauka per maža: trumpesnė pusė turi būti bent ${MIN_SHORT_SIDE} px.`,
    );
  }
  if (width * height > MAX_PIXELS) {
    throw new ImageInspectionError('TOO_LARGE', 'Nuotrauka per didelė (daugiau nei 40 MP).');
  }

  const supported = format as SupportedFormat;
  return {
    format: supported,
    mimeType: MIME_BY_FORMAT[supported],
    extension: EXTENSION_BY_FORMAT[supported],
    width,
    height,
  };
}

/**
 * Content-based validation: the real bytes decide the format, never the file
 * name or the client Content-Type. Returns dimensions of the encoded image
 * (before EXIF orientation, which keeps the short side and pixel count stable).
 */
export async function inspectImage(filePath: string): Promise<ImageInspection> {
  if (await isHeic(filePath)) {
    throw new ImageInspectionError(
      'HEIC',
      'HEIC/HEIF kol kas nepalaikomas. Pasirinkite JPEG, PNG arba WebP.',
    );
  }

  let metadata: Metadata;
  try {
    metadata = await sharp(filePath, { failOn: 'error', animated: false }).metadata();
  } catch {
    throw new ImageInspectionError('CORRUPT', 'Failas sugadintas arba neatpažintas.');
  }

  return evaluateMetadata(metadata);
}
