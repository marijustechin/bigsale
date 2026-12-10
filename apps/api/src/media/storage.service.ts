import { createReadStream, type ReadStream } from 'node:fs';
import { mkdir, mkdtemp, rename, rm, stat } from 'node:fs/promises';
import { dirname, isAbsolute, join, resolve, sep } from 'node:path';
import {
  Inject,
  Injectable,
  Logger,
  type OnApplicationBootstrap,
} from '@nestjs/common';
import type { ApiEnv } from '@bigsale/config';
import { API_CONFIG } from '../config/api-config.module';

@Injectable()
export class StorageService implements OnApplicationBootstrap {
  private readonly logger = new Logger(StorageService.name);
  private readonly baseDir: string;

  constructor(@Inject(API_CONFIG) env: ApiEnv) {
    this.baseDir = resolve(env.UPLOAD_DIR);
  }

  get baseDirectory(): string {
    return this.baseDir;
  }

  async onApplicationBootstrap(): Promise<void> {
    await mkdir(join(this.baseDir, 'tmp'), { recursive: true });
    await mkdir(join(this.baseDir, 'items'), { recursive: true });
    this.logger.log(`Upload storage ready at ${this.baseDir}`);
  }

  async createTempUploadDir(): Promise<string> {
    const tempRoot = join(this.baseDir, 'tmp');
    // Self-healing: bootstrap creates it, but a fresh test volume may not exist yet.
    await mkdir(tempRoot, { recursive: true });
    return mkdtemp(join(tempRoot, 'upload-'));
  }

  /**
   * Resolves a server-generated storage key inside `UPLOAD_DIR`. Absolute
   * paths, `..` segments and NUL bytes are rejected so a malformed key can
   * never escape the upload root.
   */
  resolveKey(key: string): string {
    if (!key || key.includes('\0')) {
      throw new Error('Invalid storage key');
    }
    const normalized = key.replace(/\\/g, '/');
    if (isAbsolute(normalized) || normalized.startsWith('/')) {
      throw new Error('Absolute storage keys are not allowed');
    }
    if (normalized.split('/').includes('..')) {
      throw new Error('Path traversal is not allowed');
    }
    const resolved = resolve(this.baseDir, normalized);
    const prefix = this.baseDir.endsWith(sep) ? this.baseDir : `${this.baseDir}${sep}`;
    if (resolved !== this.baseDir && !resolved.toLowerCase().startsWith(prefix.toLowerCase())) {
      throw new Error('Storage key escapes the upload root');
    }
    return resolved;
  }

  finalKey(itemId: string, photoId: string, extension: string): string {
    return `items/${itemId}/${photoId}/original.${extension}`;
  }

  async moveIntoPlace(sourcePath: string, key: string): Promise<void> {
    const destination = this.resolveKey(key);
    await mkdir(dirname(destination), { recursive: true });
    await rename(sourcePath, destination);
  }

  async removeDirectory(path: string): Promise<void> {
    await rm(path, { recursive: true, force: true });
  }

  async removeKey(key: string): Promise<void> {
    await rm(this.resolveKey(key), { force: true });
  }

  async exists(key: string): Promise<boolean> {
    try {
      const info = await stat(this.resolveKey(key));
      return info.isFile();
    } catch {
      return false;
    }
  }

  async fileSize(key: string): Promise<number> {
    const info = await stat(this.resolveKey(key));
    return info.size;
  }

  createReadStream(key: string): ReadStream {
    return createReadStream(this.resolveKey(key));
  }
}
