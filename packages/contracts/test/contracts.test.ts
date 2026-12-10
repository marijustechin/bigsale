import { describe, expect, it } from 'vitest';
import {
  ErrorResponseSchema,
  HealthLiveResponseSchema,
  HealthResponseSchema,
} from '../src';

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
