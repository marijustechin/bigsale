import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { ErrorResponseSchema } from '@bigsale/contracts';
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

const NEW_PASSWORD = 'naujas-slaptazodis-8';

let context: TestContext;

beforeAll(async () => {
  context = await createTestContext();
});

afterAll(async () => {
  await context.app.close();
});

beforeEach(async () => {
  await resetDatabase(context.prisma);
  await seedAdmin(context.prisma);
});

function changePassword(
  cookie: string,
  body: { currentPassword: string; newPassword: string },
  includeOrigin = true,
) {
  const headers: Record<string, string> = {
    cookie,
    'content-type': 'application/json',
  };
  if (includeOrigin) {
    headers.origin = TEST_ORIGIN;
  }
  return context.app.inject({
    method: 'POST',
    url: '/api/auth/password',
    headers,
    payload: body,
  });
}

describe('POST /api/auth/password', () => {
  it('pakeičia slaptažodį, palieka dabartinę sesiją ir atjungia kitas', async () => {
    const currentSession = await login(context.app);
    const otherSession = await login(context.app);

    const response = await changePassword(currentSession, {
      currentPassword: ADMIN_PASSWORD,
      newPassword: NEW_PASSWORD,
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ changed: true, sessionsRevoked: 1 });

    const currentMe = await context.app.inject({
      method: 'GET',
      url: '/api/auth/me',
      headers: { cookie: currentSession },
    });
    expect(currentMe.statusCode).toBe(200);

    const otherMe = await context.app.inject({
      method: 'GET',
      url: '/api/auth/me',
      headers: { cookie: otherSession },
    });
    expect(otherMe.statusCode).toBe(401);

    const oldLogin = await context.app.inject({
      method: 'POST',
      url: '/api/auth/login',
      headers: { origin: TEST_ORIGIN, 'content-type': 'application/json' },
      payload: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    });
    expect(oldLogin.statusCode).toBe(401);

    const newLogin = await context.app.inject({
      method: 'POST',
      url: '/api/auth/login',
      headers: { origin: TEST_ORIGIN, 'content-type': 'application/json' },
      payload: { email: ADMIN_EMAIL, password: NEW_PASSWORD },
    });
    expect(newLogin.statusCode).toBe(200);
  });

  it('atmestas neteisingas dabartinis slaptažodis', async () => {
    const cookie = await login(context.app);

    const response = await changePassword(cookie, {
      currentPassword: 'neteisingas-dabartinis-123',
      newPassword: NEW_PASSWORD,
    });

    expect(response.statusCode).toBe(400);
    const body = ErrorResponseSchema.parse(response.json());
    expect(body.error.code).toBe('VALIDATION_ERROR');
    expect(body.error.fields?.currentPassword).toContain('Neteisingas');

    const oldLogin = await context.app.inject({
      method: 'POST',
      url: '/api/auth/login',
      headers: { origin: TEST_ORIGIN, 'content-type': 'application/json' },
      payload: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    });
    expect(oldLogin.statusCode).toBe(200);
  });

  it('atmeta trumpesnį nei 8 simbolių naują slaptažodį', async () => {
    const cookie = await login(context.app);

    const response = await changePassword(cookie, {
      currentPassword: ADMIN_PASSWORD,
      newPassword: '1234567',
    });

    expect(response.statusCode).toBe(400);
    const body = ErrorResponseSchema.parse(response.json());
    expect(body.error.fields?.newPassword).toContain('8');
  });

  it('atmeta naują slaptažodį, kuris sutampa su dabartiniu', async () => {
    const cookie = await login(context.app);

    const response = await changePassword(cookie, {
      currentPassword: ADMIN_PASSWORD,
      newPassword: ADMIN_PASSWORD,
    });

    expect(response.statusCode).toBe(400);
    const body = ErrorResponseSchema.parse(response.json());
    expect(body.error.fields?.newPassword).toContain('skirtis');
  });

  it('be sesijos → 401', async () => {
    const response = await changePassword('', {
      currentPassword: ADMIN_PASSWORD,
      newPassword: NEW_PASSWORD,
    });

    expect(response.statusCode).toBe(401);
  });

  it('be leidžiamo Origin → 403', async () => {
    const cookie = await login(context.app);
    const response = await changePassword(
      cookie,
      { currentPassword: ADMIN_PASSWORD, newPassword: NEW_PASSWORD },
      false,
    );

    expect(response.statusCode).toBe(403);
    expect(ErrorResponseSchema.parse(response.json()).error.code).toBe('CSRF_REJECTED');
  });

  it('įrašo audit log be slaptažodžių ar hashų', async () => {
    const currentSession = await login(context.app);
    await login(context.app);

    const response = await changePassword(currentSession, {
      currentPassword: ADMIN_PASSWORD,
      newPassword: NEW_PASSWORD,
    });
    expect(response.statusCode).toBe(200);

    const entry = await context.prisma.auditLog.findFirstOrThrow({
      where: { action: 'auth.password_changed' },
    });
    expect(entry.metadata).toEqual({ sessionsRevoked: 1 });
    const serialized = JSON.stringify(entry);
    expect(serialized).not.toContain(ADMIN_PASSWORD);
    expect(serialized).not.toContain(NEW_PASSWORD);
    expect(serialized).not.toContain('$argon2');
  });
});
