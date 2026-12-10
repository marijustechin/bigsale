import { describe, expect, it } from 'vitest';
import { loadApiEnv, loadServerEnv, loadWebEnv } from '../src';

const validEnv = {
  DATABASE_URL: 'postgresql://bigsale:bigsale@localhost:5432/bigsale',
  SESSION_SECRET: 'dev-placeholder-not-a-secret-change-before-bs-003',
};

describe('server env', () => {
  it('nuskaito numatytąsias reikšmes', () => {
    const env = loadServerEnv(validEnv);

    expect(env.NODE_ENV).toBe('development');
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

  it('produkcijoje reikalauja ilgo SESSION_SECRET', () => {
    expect(() =>
      loadServerEnv({ ...validEnv, NODE_ENV: 'production', SESSION_SECRET: 'short' }),
    ).toThrow(/SESSION_SECRET/);
  });
});

describe('API env', () => {
  it('PORT numatytasis 3001', () => {
    expect(loadApiEnv(validEnv).PORT).toBe(3001);
  });

  it('PORT iš eilutės paverčiamas skaičiumi', () => {
    expect(loadApiEnv({ ...validEnv, PORT: '3101' }).PORT).toBe(3101);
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
