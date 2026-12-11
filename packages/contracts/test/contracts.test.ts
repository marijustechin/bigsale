import { describe, expect, it } from 'vitest';
import {
  ADMIN_PASSWORD_CHANGE_MIN_LENGTH,
  ChangePasswordRequestSchema,
  ChangePasswordResponseSchema,
  ErrorResponseSchema,
  HealthLiveResponseSchema,
  HealthResponseSchema,
  IdempotencyKeySchema,
  ItemDetailSchema,
  LoginRequestSchema,
  parseEuroToCents,
  formatCentsToEuros,
  sanitizeAdminReturnUrl,
} from '../src';
import {
  readChangePasswordResponse,
  readCreateItemResponse,
  readErrorResponse,
  readItemDetail,
  readItemsListResponse,
} from '../src/client';

const now = new Date().toISOString();

describe('HealthResponseSchema', () => {
  it('priima pilną health atsakymą', () => {
    const parsed = HealthResponseSchema.safeParse({
      status: 'ok',
      db: 'ok',
      version: '0.1.0',
      timestamp: now,
    });

    expect(parsed.success).toBe(true);
  });

  it('priima db fail būseną', () => {
    const parsed = HealthResponseSchema.safeParse({
      status: 'ok',
      db: 'fail',
      version: '0.1.0',
      timestamp: now,
    });

    expect(parsed.success).toBe(true);
  });

  it('atmeta neteisingą db reikšmę', () => {
    const parsed = HealthResponseSchema.safeParse({
      status: 'ok',
      db: 'down',
      version: '0.1.0',
      timestamp: now,
    });

    expect(parsed.success).toBe(false);
  });

  it('atmeta neteisingą timestamp', () => {
    const parsed = HealthResponseSchema.safeParse({
      status: 'ok',
      db: 'ok',
      version: '0.1.0',
      timestamp: 'vakar',
    });

    expect(parsed.success).toBe(false);
  });
});

describe('HealthLiveResponseSchema', () => {
  it('neturi db lauko', () => {
    expect(
      HealthLiveResponseSchema.safeParse({ status: 'ok', version: '0.1.0', timestamp: now })
        .success,
    ).toBe(true);
  });
});

describe('ErrorResponseSchema', () => {
  it('priima struktūruotą klaidą su fields', () => {
    const parsed = ErrorResponseSchema.safeParse({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Neteisingi duomenys.',
        requestId: '123',
        fields: { name: 'Privalomas' },
      },
    });

    expect(parsed.success).toBe(true);
  });
});

describe('auth ir idempotencijos sutartys', () => {
  it('normalizuoja el. paštą', () => {
    const parsed = LoginRequestSchema.parse({
      email: '  Admin@BigSale.LOCAL ',
      password: 'slaptazodis-123',
    });
    expect(parsed.email).toBe('admin@bigsale.local');
  });

  it('atmeta neteisingą el. paštą', () => {
    expect(LoginRequestSchema.safeParse({ email: 'ne-el-pastas', password: 'x' }).success).toBe(
      false,
    );
  });

  it('priima tik UUID v4 idempotencijos raktą', () => {
    expect(IdempotencyKeySchema.safeParse('3f2b8a1e-6c4d-4f0a-9b2e-1a2b3c4d5e6f').success).toBe(
      true,
    );
    expect(IdempotencyKeySchema.safeParse('not-a-uuid').success).toBe(false);
    expect(IdempotencyKeySchema.safeParse('3f2b8a1e-6c4d-1f0a-9b2e-1a2b3c4d5e6f').success).toBe(
      false,
    );
  });

  it('item detalė neturi pavadinimo, aprašymo, kategorijos ar pardavimo kainos', () => {
    const keys = Object.keys(ItemDetailSchema.shape);
    expect(keys).not.toContain('title');
    expect(keys).not.toContain('description');
    expect(keys).not.toContain('category');
    expect(keys).not.toContain('priceCents');
    expect(keys).toContain('costCents');
  });
});

describe('euro konvertavimas', () => {
  it('konvertuoja sveikus ir dešimtainius eurus į centus', () => {
    expect(parseEuroToCents('12')).toBe(1200);
    expect(parseEuroToCents('12,5')).toBe(1250);
    expect(parseEuroToCents('12.50')).toBe(1250);
    expect(parseEuroToCents(' 0,05 ')).toBe(5);
    expect(parseEuroToCents('9999999,99')).toBe(999999999);
  });

  it('atmeta neigiamas, per dideles ir neteisingas reikšmes', () => {
    for (const value of ['', '-1', '1,234', '1.234', 'abc', '1,2,3', '10000000']) {
      expect(parseEuroToCents(value)).toBeNull();
    }
  });

  it('formatuoja centus atgal į eurus', () => {
    expect(formatCentsToEuros(0)).toBe('0,00');
    expect(formatCentsToEuros(5)).toBe('0,05');
    expect(formatCentsToEuros(1250)).toBe('12,50');
    expect(formatCentsToEuros(999999999)).toBe('9999999,99');
  });
});

describe('returnUrl sanitizavimas', () => {
  it('palieka leidžiamus admin kelius', () => {
    expect(sanitizeAdminReturnUrl('/admin')).toBe('/admin');
    expect(sanitizeAdminReturnUrl('/admin/items/new')).toBe('/admin/items/new');
    expect(sanitizeAdminReturnUrl('/admin?tab=1')).toBe('/admin?tab=1');
  });

  it('atmeta išorinius, protokolo santykinius ir backslash kelius', () => {
    for (const value of [
      'https://evil.example',
      '//evil.example',
      '/admin//evil',
      '/admin\\evil',
      '/administrator',
      '/',
      '',
      null,
    ]) {
      expect(sanitizeAdminReturnUrl(value)).toBe('/admin');
    }
  });
});

describe('client-safe guards (be Zod)', () => {
  const item = {
    id: '3f2b8a1e-6c4d-4f0a-9b2e-1a2b3c4d5e6f',
    status: 'ready',
    barcode: '4770123456789',
    condition: 'good',
    physicalCheck: null,
    costCents: 1250,
    createdAt: now,
    updatedAt: now,
    photos: [
      {
        id: '4f2b8a1e-6c4d-4f0a-9b2e-1a2b3c4d5e6f',
        sortOrder: 0,
        status: 'ready',
        width: 1200,
        height: 1600,
        errorCode: null,
      },
    ],
  };

  it('priima teisingą item detalę ir create atsakymą', () => {
    expect(readItemDetail(item)?.id).toBe(item.id);
    expect(readCreateItemResponse({ ...item, deduplicated: true })?.deduplicated).toBe(true);
    expect(readCreateItemResponse(item)).toBeNull();
  });

  it('atmeta neteisingą item struktūrą', () => {
    expect(readItemDetail(null)).toBeNull();
    expect(readItemDetail({ ...item, status: 'unknown' })).toBeNull();
    expect(readItemDetail({ ...item, photos: [{ ...item.photos[0], status: 'bad' }] })).toBeNull();
    expect(readItemDetail({ ...item, photos: 'nope' })).toBeNull();
    expect(readItemDetail({ ...item, condition: 'puiki' })).toBeNull();
  });

  it('priima sąrašą ir atmeta neteisingus elementus', () => {
    const valid = readItemsListResponse({
      items: [
        {
          id: item.id,
          status: 'processing',
          photoCount: 2,
          createdAt: now,
          updatedAt: now,
        },
      ],
    });
    expect(valid?.items).toHaveLength(1);
    expect(readItemsListResponse({ items: [{ id: item.id }] })).toBeNull();
    expect(readItemsListResponse({})).toBeNull();
  });

  it('normalizuoja klaidos atsakymą ir išmeta ne tekstinius laukus', () => {
    const parsed = readErrorResponse({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Blogai.',
        requestId: 'req-1',
        fields: { photos: 'Per maža', ignored: 42 },
      },
    });
    expect(parsed?.error.fields).toEqual({ photos: 'Per maža' });
    expect(readErrorResponse({ error: { code: 'X' } })).toBeNull();
    expect(readErrorResponse(null)).toBeNull();
  });

  it('client guard rezultatas atitinka Zod schemą', () => {
    expect(ItemDetailSchema.safeParse(readItemDetail(item)).success).toBe(true);
  });
});

describe('slaptažodžio keitimo sutartis', () => {
  it('reikalauja bent 8 simbolių ir nekelia kompozicijos reikalavimų', () => {
    expect(ADMIN_PASSWORD_CHANGE_MIN_LENGTH).toBe(8);

    const accepted = ChangePasswordRequestSchema.safeParse({
      currentPassword: 'dabartinis-slaptazodis',
      newPassword: 'abcdefgh',
    });
    expect(accepted.success).toBe(true);

    const tooShort = ChangePasswordRequestSchema.safeParse({
      currentPassword: 'dabartinis-slaptazodis',
      newPassword: 'abcdefg',
    });
    expect(tooShort.success).toBe(false);
    if (!tooShort.success) {
      expect(tooShort.error.issues[0]?.path).toEqual(['newPassword']);
    }
  });

  it('reikalauja dabartinio slaptažodžio', () => {
    const parsed = ChangePasswordRequestSchema.safeParse({
      currentPassword: '',
      newPassword: 'abcdefgh',
    });
    expect(parsed.success).toBe(false);
  });

  it('aprašo sėkmės atsakymą ir client guard jį priima', () => {
    const response = { changed: true, sessionsRevoked: 2 };
    expect(ChangePasswordResponseSchema.parse(response)).toEqual(response);
    expect(readChangePasswordResponse(response)).toEqual(response);
    expect(readChangePasswordResponse({ changed: false, sessionsRevoked: 0 })).toBeNull();
    expect(readChangePasswordResponse({ changed: true, sessionsRevoked: -1 })).toBeNull();
  });
});
