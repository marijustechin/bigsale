import { Inject, Injectable } from '@nestjs/common';
import type { ApiEnv } from '@bigsale/config';
import {
  isLoginThrottleEnabled,
  LOGIN_RATE_LIMIT_MAX_ATTEMPTS,
  LOGIN_RATE_LIMIT_WINDOW_MS,
} from '@bigsale/security';
import { API_CONFIG } from '../config/api-config.module';

/**
 * In-memory login throttle, keyed by account (never by IP), and only enabled in
 * pilot/production. Development and test environments always allow the owner
 * and the test suite in; the base auth (Argon2id, DB sessions, CSRF) stays.
 *
 * One API process only; a shared store (DB/Redis) is a later task.
 */
@Injectable()
export class LoginRateLimitService {
  private readonly failures = new Map<string, number[]>();
  readonly enabled: boolean;

  constructor(@Inject(API_CONFIG) env: Pick<ApiEnv, 'NODE_ENV' | 'APP_ENV'>) {
    this.enabled = isLoginThrottleEnabled(env);
  }

  /** Returns seconds to wait when the key is already blocked, otherwise null. */
  check(key: string, now: number = Date.now()): number | null {
    if (!this.enabled) {
      return null;
    }
    const timestamps = this.prune(key, now);
    if (timestamps.length < LOGIN_RATE_LIMIT_MAX_ATTEMPTS) {
      return null;
    }
    return this.retryAfterSeconds(timestamps, now);
  }

  /** Records a failure and returns seconds to wait if the threshold is reached. */
  recordFailure(key: string, now: number = Date.now()): number | null {
    if (!this.enabled) {
      return null;
    }
    const timestamps = this.prune(key, now);
    timestamps.push(now);
    this.failures.set(key, timestamps);
    if (timestamps.length < LOGIN_RATE_LIMIT_MAX_ATTEMPTS) {
      return null;
    }
    return this.retryAfterSeconds(timestamps, now);
  }

  clear(key: string): void {
    this.failures.delete(key);
  }

  private prune(key: string, now: number): number[] {
    const cutoff = now - LOGIN_RATE_LIMIT_WINDOW_MS;
    const timestamps = (this.failures.get(key) ?? []).filter((value) => value > cutoff);
    if (timestamps.length === 0) {
      this.failures.delete(key);
      return [];
    }
    this.failures.set(key, timestamps);
    return timestamps;
  }

  private retryAfterSeconds(timestamps: number[], now: number): number {
    const oldest = timestamps[0] ?? now;
    const remainingMs = Math.max(1000, oldest + LOGIN_RATE_LIMIT_WINDOW_MS - now);
    return Math.ceil(remainingMs / 1000);
  }
}
