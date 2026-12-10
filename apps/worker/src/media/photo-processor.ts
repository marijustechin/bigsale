import { mkdir, readFile, rename, rm } from 'node:fs/promises';
import { dirname } from 'node:path';
import { randomUUID } from 'node:crypto';
import sharp, { type JpegOptions, type PngOptions, type WebpOptions } from 'sharp';

export const MAIN_MAX_SIDE = 2048;
export const THUMB_MAX_SIDE = 480;

export type ProcessedFormat = 'jpeg' | 'png' | 'webp';

export const EXTENSION_BY_FORMAT: Record<ProcessedFormat, string> = {
  jpeg: 'jpg',
  png: 'png',
  webp: 'webp',
};

export interface ProcessPhotoInput {
  inputPath: string;
  mainPath: string;
  thumbPath: string;
  format: ProcessedFormat;
}

export interface ProcessedPhoto {
  width: number;
  height: number;
}

function formatOptions(format: ProcessedFormat): JpegOptions | PngOptions | WebpOptions {
  switch (format) {
    case 'jpeg':
      return { quality: 82, mozjpeg: true };
    case 'png':
      return { compressionLevel: 9 };
    case 'webp':
      return { quality: 82, effort: 4 };
  }
}

async function atomicMove(source: string, destination: string): Promise<void> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      await rename(source, destination);
      return;
    } catch (error: unknown) {
      lastError = error;
      // Windows sometimes reports EBUSY/EPERM while a handle is still closing.
      await rm(destination, { force: true }).catch(() => undefined);
      await new Promise((resolvePromise) => setTimeout(resolvePromise, 40 * (attempt + 1)));
    }
  }
  throw lastError;
}

/**
 * Normalises orientation, strips EXIF/GPS (sharp drops metadata unless asked
 * to keep it), scales down proportionally without cropping and produces a
 * thumbnail. The main image is never enlarged.
 */
export async function processPhotoFile(input: ProcessPhotoInput): Promise<ProcessedPhoto> {
  await mkdir(dirname(input.mainPath), { recursive: true });
  await mkdir(dirname(input.thumbPath), { recursive: true });

  const mainTemp = `${input.mainPath}.tmp-${randomUUID()}`;
  const thumbTemp = `${input.thumbPath}.tmp-${randomUUID()}`;

  try {
    // Read once: libvips then never holds the original file handle open, which
    // matters on Windows where an open handle blocks rename/unlink.
    const inputBuffer = await readFile(input.inputPath);

    const mainInfo = await sharp(inputBuffer, { failOn: 'error' })
      .rotate()
      .resize({
        width: MAIN_MAX_SIDE,
        height: MAIN_MAX_SIDE,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .toFormat(input.format, formatOptions(input.format))
      .toFile(mainTemp);

    await sharp(inputBuffer, { failOn: 'error' })
      .rotate()
      .resize({
        width: THUMB_MAX_SIDE,
        height: THUMB_MAX_SIDE,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .toFormat(input.format, formatOptions(input.format))
      .toFile(thumbTemp);

    await atomicMove(mainTemp, input.mainPath);
    await atomicMove(thumbTemp, input.thumbPath);

    return { width: mainInfo.width, height: mainInfo.height };
  } finally {
    await rm(mainTemp, { force: true }).catch(() => undefined);
    await rm(thumbTemp, { force: true }).catch(() => undefined);
  }
}

export function formatFromMimeType(mimeType: string): ProcessedFormat | null {
  switch (mimeType) {
    case 'image/jpeg':
      return 'jpeg';
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
    default:
      return null;
  }
}
