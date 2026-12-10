import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { SESSION_TOKEN_BYTES } from './constants';

function base64Url(buffer: Buffer): string {
  return buffer.toString('base64url');
}

function sign(value: string, secret: string): string {
  return base64Url(createHmac('sha256', secret).update(value).digest());
}

function safeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }
  return timingSafeEqual(leftBuffer, rightBuffer);
}

/** 32 random bytes, base64url-encoded. Only this value is hashed in the database. */
export function generateSessionToken(): string {
  return base64Url(randomBytes(SESSION_TOKEN_BYTES));
}

/** Cookie payload: `<token>.<HMAC-SHA256(secret, token)>`. */
export function signSessionToken(token: string, secret: string): string {
  return `${token}.${sign(token, secret)}`;
}

/**
 * Verifies the cookie signature and returns the raw token, or `null` when the
 * cookie is malformed or has been tampered with.
 */
export function verifySessionCookie(cookieValue: string, secret: string): string | null {
  const separator = cookieValue.lastIndexOf('.');
  if (separator <= 0 || separator === cookieValue.length - 1) {
    return null;
  }
  const token = cookieValue.slice(0, separator);
  const signature = cookieValue.slice(separator + 1);
  if (!/^[A-Za-z0-9_-]+$/.test(token) || !/^[A-Za-z0-9_-]+$/.test(signature)) {
    return null;
  }
  if (!safeEqual(signature, sign(token, secret))) {
    return null;
  }
  return token;
}

/** SHA-256 of the session token, stored in `admin_sessions.token_hash`. */
export function hashSessionToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/**
 * Pseudonymises client IP / User-Agent before storage. Raw values never reach
 * the database or the logs.
 */
export function hashClientFingerprint(value: string, secret: string): string {
  return base64Url(createHmac('sha256', secret).update(value).digest());
}
