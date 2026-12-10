import { describe, expect, it } from 'vitest';
import {
  generateSessionToken,
  hashClientFingerprint,
  hashPassword,
  hashSessionToken,
  isPlaceholderSecret,
  isWeakPassword,
  signSessionToken,
  verifyPassword,
  verifySessionCookie,
} from '../src';

const SECRET = 'test-only-hmac-key-0123456789abcdef0123456789';

describe('password hashing', () => {
  it('hashes with Argon2id and verifies the original password', async () => {
    const passwordHash = await hashPassword('teisingas-slaptazodis-42');
    expect(passwordHash.startsWith('$argon2id$')).toBe(true);
    await expect(verifyPassword(passwordHash, 'teisingas-slaptazodis-42')).resolves.toBe(true);
    await expect(verifyPassword(passwordHash, 'neteisingas-slaptazodis')).resolves.toBe(false);
  });

  it('returns false instead of throwing for a malformed hash', async () => {
    await expect(verifyPassword('not-a-hash', 'whatever')).resolves.toBe(false);
  });

  it('rejects weak and placeholder seed passwords', () => {
    expect(isWeakPassword('short')).toBe(true);
    expect(isWeakPassword('123456789012')).toBe(true);
    expect(isWeakPassword('Password')).toBe(true);
    expect(isWeakPassword('bigsale-demo-admin-2026')).toBe(false);
  });
});

describe('session tokens', () => {
  it('signs and verifies a cookie, and rejects tampering', () => {
    const token = generateSessionToken();
    const cookie = signSessionToken(token, SECRET);

    expect(cookie).not.toBe(token);
    expect(verifySessionCookie(cookie, SECRET)).toBe(token);
    expect(verifySessionCookie(`${cookie}x`, SECRET)).toBeNull();
    expect(verifySessionCookie(cookie, 'another-secret-another-secret-1234')).toBeNull();
    expect(verifySessionCookie('garbage', SECRET)).toBeNull();
  });

  it('produces a different token on every call', () => {
    expect(generateSessionToken()).not.toBe(generateSessionToken());
  });

  it('hashes the token with SHA-256 for storage', () => {
    const token = generateSessionToken();
    const hash = hashSessionToken(token);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hash).not.toContain(token);
  });
});

describe('client fingerprints', () => {
  it('is deterministic per secret and does not expose the raw value', () => {
    const first = hashClientFingerprint('203.0.113.9', SECRET);
    expect(first).toBe(hashClientFingerprint('203.0.113.9', SECRET));
    expect(first).not.toContain('203.0.113.9');
    expect(first).not.toBe(hashClientFingerprint('203.0.113.9', 'another-secret-another-123456'));
  });
});

describe('placeholder secret policy', () => {
  it('rejects known placeholders in any case', () => {
    for (const value of [
      'secret',
      'CHANGE-ME',
      'dev-placeholder',
      'dev-placeholder-not-a-secret-change-before-bs-003-auth',
      'your-secret',
      'placeholder',
    ]) {
      expect(isPlaceholderSecret(value)).toBe(true);
    }
  });

  it('accepts a long random-looking secret', () => {
    expect(isPlaceholderSecret('bigsale-dev-only-hmac-key-2026-12-10-a7f3')).toBe(false);
    expect(isPlaceholderSecret(SECRET)).toBe(false);
  });
});
