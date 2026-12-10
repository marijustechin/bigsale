import { createHash } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { Inject, Injectable } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { ItemFieldsSchema, type ItemFields } from '@bigsale/contracts';
import { apiErrors } from '../common/api-error';
import {
  ITEM_FIELD_NAMES,
  MAX_PHOTO_COUNT,
  MAX_REQUEST_BYTES,
  type ItemFieldName,
} from './media.constants';
import {
  ImageInspectionError,
  inspectImage,
  type ImageInspection,
} from './image-inspection';
import { StorageService } from './storage.service';

export interface StagedFile extends ImageInspection {
  tempPath: string;
  bytes: number;
  checksumSha256: string;
}

export interface StagedUpload {
  files: StagedFile[];
  fields: Record<string, string>;
  discard: () => Promise<void>;
}

class TotalSizeError extends Error {}

const ALLOWED_FIELDS = new Set<string>(ITEM_FIELD_NAMES);

/**
 * Reads a single multipart request, streams every file to a private temp
 * directory, validates the real content with sharp and keeps the request
 * atomic: on any error the temp directory is removed before the error leaves
 * the API, so no partial item or orphan file remains.
 */
@Injectable()
export class UploadService {
  constructor(@Inject(StorageService) private readonly storage: StorageService) {}

  async receive(request: FastifyRequest): Promise<StagedUpload> {
    if (!request.isMultipart()) {
      throw apiErrors.unsupportedMedia('Siųskite multipart/form-data užklausą.');
    }

    const tempDir = await this.storage.createTempUploadDir();
    const files: StagedFile[] = [];
    const fields: Record<string, string> = {};
    const checksums = new Set<string>();
    let totalBytes = 0;

    try {
      for await (const part of request.parts()) {
        if (part.type === 'file') {
          if (part.fieldname !== 'photos') {
            part.file.resume();
            throw apiErrors.validation({ photos: 'Netinkamas failo laukas.' });
          }
          if (files.length >= MAX_PHOTO_COUNT) {
            part.file.resume();
            throw apiErrors.validation(
              { photos: `Daugiausia ${MAX_PHOTO_COUNT} nuotraukų vienai prekei.` },
              `Daugiausia ${MAX_PHOTO_COUNT} nuotraukų vienai prekei.`,
            );
          }

          const tempPath = join(tempDir, String(files.length));
          const hash = createHash('sha256');
          let bytes = 0;
          const counter = new Transform({
            transform(chunk: Buffer, _encoding, callback) {
              bytes += chunk.length;
              totalBytes += chunk.length;
              if (totalBytes > MAX_REQUEST_BYTES) {
                callback(new TotalSizeError());
                return;
              }
              hash.update(chunk);
              callback(null, chunk);
            },
          });

          try {
            await pipeline(part.file, counter, createWriteStream(tempPath));
          } catch (error: unknown) {
            if (error instanceof TotalSizeError) {
              throw apiErrors.payloadTooLarge('Visas prašymas didesnis nei 60 MiB.');
            }
            throw error;
          }

          if (part.file.truncated) {
            throw apiErrors.payloadTooLarge('Vienas failas didesnis nei 10 MiB.');
          }
          if (bytes === 0) {
            throw apiErrors.validation({ photos: 'Failas tuščias.' }, 'Failas tuščias.');
          }

          const checksumSha256 = hash.digest('hex');
          if (checksums.has(checksumSha256)) {
            throw apiErrors.duplicatePhoto();
          }

          const inspection = await this.inspectOrThrow(tempPath);
          checksums.add(checksumSha256);
          files.push({ ...inspection, tempPath, bytes, checksumSha256 });
          continue;
        }

        const name = part.fieldname;
        if (!ALLOWED_FIELDS.has(name)) {
          throw apiErrors.validation({ [name]: 'Nežinomas laukas.' });
        }
        if (fields[name] !== undefined) {
          throw apiErrors.validation({ [name]: 'Laukas pateiktas dukart.' });
        }
        const rawValue = part.value;
        const value =
          typeof rawValue === 'string'
            ? rawValue
            : Buffer.isBuffer(rawValue)
              ? rawValue.toString('utf8')
              : String(rawValue);
        fields[name] = value;
      }
    } catch (error: unknown) {
      await this.discardDir(tempDir);
      throw error;
    }

    if (files.length === 0) {
      await this.discardDir(tempDir);
      throw apiErrors.validation(
        { photos: 'Reikia bent vienos nuotraukos.' },
        'Reikia bent vienos nuotraukos.',
      );
    }

    return {
      files,
      fields,
      discard: async () => {
        await this.discardDir(tempDir);
      },
    };
  }

  /** Consumes and drops an idempotent duplicate request body. */
  async discardRequest(request: FastifyRequest): Promise<void> {
    if (!request.isMultipart()) {
      return;
    }
    try {
      for await (const part of request.parts()) {
        if (part.type === 'file') {
          part.file.resume();
        }
      }
    } catch {
      // The duplicate response does not depend on the discarded body.
    }
  }

  private async inspectOrThrow(tempPath: string): Promise<ImageInspection> {
    try {
      return await inspectImage(tempPath);
    } catch (error: unknown) {
      if (error instanceof ImageInspectionError) {
        if (error.code === 'UNSUPPORTED' || error.code === 'HEIC' || error.code === 'ANIMATED') {
          throw apiErrors.unsupportedMedia(error.message);
        }
        throw apiErrors.validation({ photos: error.message }, error.message);
      }
      throw error;
    }
  }

  private async discardDir(directory: string): Promise<void> {
    try {
      await this.storage.removeDirectory(directory);
    } catch {
      await unlink(directory).catch(() => undefined);
    }
  }
}

/**
 * Converts raw multipart string fields into the typed optional item fields.
 * Empty values become `null`; `costCents` must be an integer number of cents.
 */
export function parseItemFields(raw: Record<string, string>): ItemFields {
  const barcode = (raw.barcode ?? '').trim();
  const condition = (raw.condition ?? '').trim();
  const physicalCheck = (raw.physicalCheck ?? '').trim();
  const costRaw = (raw.costCents ?? '').trim();

  let costCents: number | null = null;
  if (costRaw.length > 0) {
    if (!/^\d{1,9}$/.test(costRaw)) {
      throw apiErrors.validation({
        costCents: 'Savikaina turi būti sveikieji centai (be kablelio).',
      });
    }
    costCents = Number(costRaw);
  }

  const parsed = ItemFieldsSchema.safeParse({
    barcode: barcode.length > 0 ? barcode : null,
    condition: condition.length > 0 ? condition : null,
    physicalCheck: physicalCheck.length > 0 ? physicalCheck : null,
    costCents,
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = (issue.path[0] as ItemFieldName | undefined) ?? '_';
      fieldErrors[key] ??= issue.message;
    }
    throw apiErrors.validation(fieldErrors);
  }

  return parsed.data;
}
