import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AdminSessionResponseSchema, ErrorResponseSchema } from '@bigsale/contracts';
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  TEST_ORIGIN,
  createTestContext,
  login,
  resetDatabase,
  seedAdmin,
  type TestContext,
} from './helpers/test-app';

let context: TestContext;

beforeAll(async () => {
  context = await createTestContext();
  await resetDatabase(context.prisma);
  await seedAdmin(context.prisma);
});

afterAll(async () => {
  await context.app.close();
});

describe('POST /api/auth/login', () => {
  it('prisijungia su teisingais duomenimis ir nustato HttpOnly sesijos cookie', async () => {
    const response = await context.app.inject({
      method: 'POST',
      url: '/api/auth/login',
      headers: { origin: TEST_ORIGIN, 'content-type': 'application/json' },
      payload: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    });

    expect(response.statusCode).toBe(200);
    expect(AdminSessionResponseSchema.parse(response.json()).email).toBe(ADMIN_EMAIL);

    const setCookie = response.headers['set-cookie'];
    const raw = Array.isArray(setCookie) ? setCookie.join('\n') : String(setCookie);
    expect(raw).toContain('bigsale_session=');
    expect(raw).toContain('HttpOnly');
    expect(raw).toContain('SameSite=Lax');
    expect(raw).toContain('Path=/');
    expect(raw).not.toContain('Secure');
    expect(response.body).not.toContain('$argon2');
    expect(response.body).not.toContain('token');
  });

  it('neteisingi duomenys → 401 be užuominų', async () => {
    const response = await context.app.inject({
      method: 'POST',
      url: '/api/auth/login',
      headers: { origin: TEST_ORIGIN, 'content-type': 'application/json' },
      payload: { email: ADMIN_EMAIL, password: 'neteisingas-slaptazodis' },
    });

    expect(response.statusCode).toBe(401);
    const body = ErrorResponseSchema.parse(response.json());
    expect(body.error.code).toBe('UNAUTHORIZED');
    expect(body.error.message).not.toContain('slaptažod');
  });

  it('neteisingas el. paštas → 400 VALIDATION_ERROR', async () => {
    const response = await context.app.inject({
      method: 'POST',
      url: '/api/auth/login',
      headers: { origin: TEST_ORIGIN, 'content-type': 'application/json' },
      payload: { email: 'ne-el-pastas', password: ADMIN_PASSWORD },
    });

    expect(response.statusCode).toBe(400);
    expect(ErrorResponseSchema.parse(response.json()).error.code).toBe('VALIDATION_ERROR');
  });

  it('5 nepavykę bandymai per 15 min. → 429 su Retry-After', async () => {
    const email = 'rate-limit@bigsale.local';
    for (let attempt = 1; attempt <= 4; attempt += 1) {
      const response = await context.app.inject({
        method: 'POST',
        url: '/api/auth/login',
        headers: { origin: TEST_ORIGIN, 'content-type': 'application/json' },
        payload: { email, password: 'neteisingas-slaptazodis' },
      });
      expect(response.statusCode).toBe(401);
    }

    const fifth = await context.app.inject({
      method: 'POST',
      url: '/api/auth/login',
      headers: { origin: TEST_ORIGIN, 'content-type': 'application/json' },
      payload: { email, password: 'neteisingas-slaptazodis' },
    });
    expect(fifth.statusCode).toBe(429);
    expect(Number(fifth.headers['retry-after'])).toBeGreaterThan(0);

    const blocked = await context.app.inject({
      method: 'POST',
      url: '/api/auth/login',
      headers: { origin: TEST_ORIGIN, 'content-type': 'application/json' },
      payload: { email, password: 'teisingas-slaptazodis' },
    });
    expect(blocked.statusCode).toBe(429);
  });

  it('mutacija be leidžiamo Origin → 403', async () => {
    const response = await context.app.inject({
      method: 'POST',
      url: '/api/auth/login',
      headers: { 'content-type': 'application/json' },
      payload: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    });

    expect(response.statusCode).toBe(403);
    expect(ErrorResponseSchema.parse(response.json()).error.code).toBe('CSRF_REJECTED');
  });

  it('cross-site Sec-Fetch-Site → 403', async () => {
    const response = await context.app.inject({
      method: 'POST',
      url: '/api/auth/login',
      headers: {
        origin: TEST_ORIGIN,
        'sec-fetch-site': 'cross-site',
        'content-type': 'application/json',
      },
      payload: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    });

    expect(response.statusCode).toBe(403);
  });
});

describe('GET /api/auth/me ir POST /api/auth/logout', () => {
  it('sesija leidžia /me; logout ištrina sesiją ir cookie', async () => {
    const cookie = await login(context.app);

    const me = await context.app.inject({
      method: 'GET',
      url: '/api/auth/me',
      headers: { cookie },
    });
    expect(me.statusCode).toBe(200);
    expect(AdminSessionResponseSchema.parse(me.json()).email).toBe(ADMIN_EMAIL);

    const logout = await context.app.inject({
      method: 'POST',
      url: '/api/auth/logout',
      headers: { cookie, origin: TEST_ORIGIN },
    });
    expect(logout.statusCode).toBe(204);
    expect(String(logout.headers['set-cookie'])).toContain('Max-Age=0');

    const after = await context.app.inject({
      method: 'GET',
      url: '/api/auth/me',
      headers: { cookie },
    });
    expect(after.statusCode).toBe(401);
  });

  it('be sesijos /me → 401, be duomenų nutekėjimo', async () => {
    const response = await context.app.inject({ method: 'GET', url: '/api/auth/me' });

    expect(response.statusCode).toBe(401);
    expect(ErrorResponseSchema.parse(response.json()).error.code).toBe('UNAUTHORIZED');
  });

  it('sugadintas cookie → 401', async () => {
    const response = await context.app.inject({
      method: 'GET',
      url: '/api/auth/me',
      headers: { cookie: 'bigsale_session=nesamone.nesamone' },
    });

    expect(response.statusCode).toBe(401);
  });

  it('pasibaigusi sesija (12 h absoliutus) → 401', async () => {
    const cookie = await login(context.app);

    await context.prisma.adminSession.updateMany({
      data: { expiresAt: new Date(Date.now() - 1000) },
    });

    const response = await context.app.inject({
      method: 'GET',
      url: '/api/auth/me',
      headers: { cookie },
    });
    expect(response.statusCode).toBe(401);
  });

  it('neaktyvi sesija (8 h idle) → 401', async () => {
    const cookie = await login(context.app);

    await context.prisma.adminSession.updateMany({
      data: { lastSeenAt: new Date(Date.now() - 9 * 60 * 60 * 1000) },
    });

    const response = await context.app.inject({
      method: 'GET',
      url: '/api/auth/me',
      headers: { cookie },
    });
    expect(response.statusCode).toBe(401);
  });

  it('logout be sesijos → 401', async () => {
    const response = await context.app.inject({
      method: 'POST',
      url: '/api/auth/logout',
      headers: { origin: TEST_ORIGIN },
    });
    expect(response.statusCode).toBe(401);
  });
});

describe('audit log', () => {
  it('login ir logout įrašomi be slaptažodžių ar tokenų', async () => {
    await context.prisma.auditLog.deleteMany();
    const cookie = await login(context.app);

    const rawSetCookie = cookie;
    await context.app.inject({
      method: 'POST',
      url: '/api/auth/logout',
      headers: { cookie, origin: TEST_ORIGIN },
    });

    const entries = await context.prisma.auditLog.findMany({ orderBy: { createdAt: 'asc' } });
    const actions = entries.map((entry) => entry.action);
    expect(actions).toContain('auth.login_success');
    expect(actions).toContain('auth.logout');

    const serialized = JSON.stringify(entries);
    expect(serialized).not.toContain(ADMIN_PASSWORD);
    expect(serialized).not.toContain('$argon2');
    expect(serialized).not.toContain(rawSetCookie);
  });
});
