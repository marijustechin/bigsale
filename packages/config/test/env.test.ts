import { describe, expect, it } from 'vitest';
import { loadApiEnv, loadServerEnv, loadWebEnv, loadWorkerEnv } from '../src';

const SECRET = 'test-only-hmac-key-0123456789abcdef0123456789';
const validEnv = {
  DATABASE_URL: 'postgresql://bigsale:bigsale@localhost:5432/bigsale',
  SESSION_SECRET: SECRET,
};

const validApiEnv = {
  ...validEnv,
  ALLOWED_ORIGINS: 'http://localhost:3000,http://127.0.0.1:3000',
};

describe('server env', () => {
  it('nuskaito numatytąsias reikšmes', () => {
    const env = loadServerEnv(validEnv);

    expect(env.NODE_ENV).toBe('development');
    expect(env.APP_ENV).toBe('development');
    expect(env.APP_VERSION).toBe('0.1.0');
    expect(env.AI_ENABLED).toBe(false);
    expect(env.LLM_MODEL).toBe('gpt-6.2-sol');
  });

  it('trūkstant DATABASE_URL meta aiškią klaidą', () => {
    expect(() => loadServerEnv({ SESSION_SECRET: validEnv.SESSION_SECRET })).toThrow(
      /DATABASE_URL/,
    );
  });

  it('atmeta ne postgres DATABASE_URL', () => {
    expect(() =>
      loadServerEnv({ ...validEnv, DATABASE_URL: 'mysql://localhost/bigsale' }),
    ).toThrow(/PostgreSQL/);
  });

  it('AI_ENABLED=true paverčiamas boolean', () => {
    expect(loadServerEnv({ ...validEnv, AI_ENABLED: 'true' }).AI_ENABLED).toBe(true);
  });

  it('reikalauja bent 32 simbolių SESSION_SECRET visose aplinkose', () => {
    expect(() => loadServerEnv({ ...validEnv, SESSION_SECRET: 'short' })).toThrow(
      /SESSION_SECRET/,
    );
  });

  it('atmeta žinomus placeholderius visose aplinkose', () => {
    expect(() =>
      loadServerEnv({
        ...validEnv,
        SESSION_SECRET: 'dev-placeholder-not-a-secret-change-before-bs-003',
      }),
    ).toThrow(/placeholder/i);
    expect(() =>
      loadServerEnv({ ...validEnv, SESSION_SECRET: 'change-me-change-me-change-me-change-me' }),
    ).toThrow(/placeholder/i);
  });

  it('produkcijoje atmeta demonstracinę DEV reikšmę', () => {
    expect(() =>
      loadServerEnv({
        ...validEnv,
        APP_ENV: 'production',
        SESSION_SECRET: 'bigsale-dev-only-hmac-key-2026-12-10-a7f3',
      }),
    ).toThrow(/demonstracinė/);
  });
});

describe('API env', () => {
  it('PORT numatytasis 3001 ir API_HOST – loopback', () => {
    const env = loadApiEnv(validApiEnv);
    expect(env.PORT).toBe(3001);
    expect(env.API_HOST).toBe('127.0.0.1');
  });

  it('PORT iš eilutės paverčiamas skaičiumi', () => {
    expect(loadApiEnv({ ...validApiEnv, PORT: '3101' }).PORT).toBe(3101);
  });

  it('ALLOWED_ORIGINS išskaidomas ir normalizuojamas', () => {
    const env = loadApiEnv({
      ...validApiEnv,
      ALLOWED_ORIGINS: 'http://localhost:3000/,https://bigsale.example',
    });
    expect(env.ALLOWED_ORIGINS).toEqual(['http://localhost:3000', 'https://bigsale.example']);
  });

  it('atmeta netinkamą ALLOWED_ORIGINS', () => {
    expect(() =>
      loadApiEnv({ ...validApiEnv, ALLOWED_ORIGINS: 'https://bigsale.example/path' }),
    ).toThrow(/ALLOWED_ORIGINS/);
    expect(() => loadApiEnv({ ...validApiEnv, ALLOWED_ORIGINS: 'ne-url' })).toThrow(
      /ALLOWED_ORIGINS/,
    );
  });

  it('reikalauja ALLOWED_ORIGINS', () => {
    expect(() => loadApiEnv(validEnv)).toThrow(/ALLOWED_ORIGINS/);
  });

  it('UPLOAD_DIR numatytasis ./uploads', () => {
    expect(loadApiEnv(validApiEnv).UPLOAD_DIR).toBe('./uploads');
  });
});

describe('worker env', () => {
  it('paveldi saugumo politiką ir UPLOAD_DIR', () => {
    const env = loadWorkerEnv({ ...validEnv, UPLOAD_DIR: '/data/uploads' });
    expect(env.UPLOAD_DIR).toBe('/data/uploads');
    expect(env.APP_ENV).toBe('development');
  });
});

describe('web env', () => {
  it('API_URL numatytasis localhost', () => {
    expect(loadWebEnv({}).API_URL).toBe('http://localhost:3001');
  });

  it('atmeta neteisingą API_URL', () => {
    expect(() => loadWebEnv({ API_URL: 'ne-url' })).toThrow(/API_URL/);
  });
});
