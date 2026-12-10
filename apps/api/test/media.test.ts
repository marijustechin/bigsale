import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Metadata } from 'sharp';
import type { ApiEnv } from '@bigsale/config';
import { parseItemFields } from '../src/media/upload.service';
import {
  ImageInspectionError,
  evaluateMetadata,
  inspectImage,
} from '../src/media/image-inspection';
import { StorageService } from '../src/media/storage.service';
import { LoginRateLimitService } from '../src/auth/login-rate-limit.service';
import {
  serializeClearedSessionCookie,
  serializeSessionCookie,
  sessionCookieName,
} from '../src/auth/session-cookie';

function baseMetadata(overrides: Partial<Metadata>): Metadata {
  return { format: 'jpeg', width: 1200, height: 900, ...overrides } as Metadata;
}

describe('evaluateMetadata', () => {
  it('priima JPEG, PNG ir WebP su pakankama raiška', () => {
    expect(evaluateMetadata(baseMetadata({ format: 'jpeg' }))).toMatchObject({
      format: 'jpeg',
      mimeType: 'image/jpeg',
      extension: 'jpg',
    });
    expect(evaluateMetadata(baseMetadata({ format: 'png' })).format).toBe('png');
    expect(evaluateMetadata(baseMetadata({ format: 'webp' })).format).toBe('webp');
  });

  it('atmeta HEIC su aiškiu kodu', () => {
    expect(() => evaluateMetadata(baseMetadata({ format: 'heif' }))).toThrow(ImageInspectionError);
    try {
      evaluateMetadata(baseMetadata({ format: 'heif' }));
    } catch (error: unknown) {
      expect((error as ImageInspectionError).code).toBe('HEIC');
    }
  });

  it('atmeta SVG ir kitus neleistinus formatus', () => {
    try {
      evaluateMetadata(baseMetadata({ format: 'svg', width: 400, height: 400 }));
      throw new Error('should have thrown');
    } catch (error: unknown) {
      expect((error as ImageInspectionError).code).toBe('UNSUPPORTED');
    }
  });

  it('atmeta animuotus / kelių puslapių failus', () => {
    try {
      evaluateMetadata(baseMetadata({ format: 'webp', pages: 2 }));
      throw new Error('should have thrown');
    } catch (error: unknown) {
      expect((error as ImageInspectionError).code).toBe('ANIMATED');
    }
  });

  it('atmeta per mažą raišką', () => {
    try {
      evaluateMetadata(baseMetadata({ width: 319, height: 1000 }));
      throw new Error('should have thrown');
    } catch (error: unknown) {
      expect((error as ImageInspectionError).code).toBe('TOO_SMALL');
    }
  });

  it('atmeta per didelį pikselių skaičių', () => {
    try {
      evaluateMetadata(baseMetadata({ width: 8000, height: 6000 }));
      throw new Error('should have thrown');
    } catch (error: unknown) {
      expect((error as ImageInspectionError).code).toBe('TOO_LARGE');
    }
  });

  it('atmeta failą be išmatavimų', () => {
    try {
      evaluateMetadata(baseMetadata({ width: undefined, height: undefined }));
      throw new Error('should have thrown');
    } catch (error: unknown) {
      expect((error as ImageInspectionError).code).toBe('CORRUPT');
    }
  });
});

describe('inspectImage', () => {
  it('atpažįsta HEIC pagal ftyp dėžę ir atmeta aiškiu kodu', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'bigsale-heic-'));
    const filePath = join(directory, `${randomUUID()}.heic`);
    const buffer = Buffer.alloc(64);
    buffer.write('ftyp', 4, 'ascii');
    buffer.write('heic', 8, 'ascii');
    await writeFile(filePath, buffer);

    try {
      await inspectImage(filePath);
      throw new Error('should have thrown');
    } catch (error: unknown) {
      expect((error as ImageInspectionError).code).toBe('HEIC');
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
});

describe('parseItemFields', () => {
  it('tuščius laukus paverčia null', () => {
    expect(parseItemFields({})).toEqual({
      barcode: null,
      condition: null,
      physicalCheck: null,
      costCents: null,
    });
  });

  it('priima pilnus papildomus laukus', () => {
    expect(
      parseItemFields({
        barcode: ' 4770123456789 ',
        condition: 'very_good',
        physicalCheck: ' Įbrėžimas ',
        costCents: '1250',
      }),
    ).toEqual({
      barcode: '4770123456789',
      condition: 'very_good',
      physicalCheck: 'Įbrėžimas',
      costCents: 1250,
    });
  });

  it('atmeta netinkamą būklę, savikainą ir per ilgą barkodą', () => {
    expect(() => parseItemFields({ condition: 'puiki' })).toThrow();
    expect(() => parseItemFields({ costCents: '12,50' })).toThrow();
    expect(() => parseItemFields({ costCents: '-5' })).toThrow();
    expect(() => parseItemFields({ barcode: 'x'.repeat(65) })).toThrow();
  });

  it('priima nulį kaip savikainą', () => {
    expect(parseItemFields({ costCents: '0' }).costCents).toBe(0);
  });
});

describe('StorageService.resolveKey', () => {
  const env = {
    UPLOAD_DIR: join(tmpdir(), 'bigsale-storage-unit'),
  } as ApiEnv;
  const storage = new StorageService(env);

  it('leidžia saugius serverio generuotus raktus', () => {
    expect(storage.resolveKey('items/abc/def/main.jpg')).toContain('items');
    expect(storage.resolveKey('tmp/upload-1/file')).toContain('upload-1');
  });

  it('atmeta kelio traversal, absoliučius kelius ir NUL', () => {
    for (const key of ['../secret', 'items/../../secret', '/etc/passwd', 'C:\\Windows\\win.ini', 'a\0b']) {
      expect(() => storage.resolveKey(key)).toThrow();
    }
  });
});

describe('sesijos cookie politika', () => {
  const devEnv = { APP_ENV: 'development' } as ApiEnv;
  const prodEnv = { APP_ENV: 'production' } as ApiEnv;

  it('DEV naudoja bigsale_session be Secure (LAN HTTP)', () => {
    expect(sessionCookieName('development')).toBe('bigsale_session');
    const cookie = serializeSessionCookie(devEnv, 'token.signature');
    expect(cookie).toContain('bigsale_session=token.signature');
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Lax');
    expect(cookie).not.toContain('Secure');
  });

  it('produkcijoje naudoja __Host- ir Secure', () => {
    expect(sessionCookieName('production')).toBe('__Host-bigsale_session');
    const cookie = serializeSessionCookie(prodEnv, 'token.signature');
    expect(cookie).toContain('__Host-bigsale_session=');
    expect(cookie).toContain('Secure');
    expect(cookie).toContain('Path=/');
  });

  it('logout išvalo cookie abiem aplinkoms', () => {
    expect(serializeClearedSessionCookie(devEnv)).toContain('Max-Age=0');
    expect(serializeClearedSessionCookie(prodEnv)).toContain('Secure');
  });
});

describe('LoginRateLimitService', () => {
  it('blokuoja po 5 nepavykusių bandymų ir atsiblokuoja pasibaigus langui', () => {
    const limiter = new LoginRateLimitService();
    const start = 1_000_000;
    const key = 'ip|email';

    expect(limiter.recordFailure(key, start)).toBeNull();
    expect(limiter.recordFailure(key, start + 1)).toBeNull();
    expect(limiter.recordFailure(key, start + 2)).toBeNull();
    expect(limiter.recordFailure(key, start + 3)).toBeNull();
    expect(limiter.recordFailure(key, start + 4)).not.toBeNull();
    expect(limiter.check(key, start + 5)).not.toBeNull();
    expect(limiter.check(key, start + 15 * 60 * 1000 + 10)).toBeNull();
  });

  it('sėkmingas prisijungimas išvalo limitą', () => {
    const limiter = new LoginRateLimitService();
    const now = 2_000_000;
    for (let attempt = 0; attempt < 4; attempt += 1) {
      limiter.recordFailure('ip|email', now + attempt);
    }
    limiter.clear('ip|email');
    expect(limiter.check('ip|email', now + 10)).toBeNull();
  });

  it('skirtingi raktai neveikia vienas kito', () => {
    const limiter = new LoginRateLimitService();
    for (let attempt = 0; attempt < 5; attempt += 1) {
      limiter.recordFailure('ip-a|email', 3_000_000 + attempt);
    }
    expect(limiter.check('ip-b|email', 3_000_010)).toBeNull();
  });
});
