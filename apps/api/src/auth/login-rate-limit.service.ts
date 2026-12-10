import { Injectable } from '@nestjs/common';
import {
  LOGIN_RATE_LIMIT_MAX_ATTEMPTS,
  LOGIN_RATE_LIMIT_WINDOW_MS,
} from '@bigsale/security';

/**
 * In-memory login throttle. BS-003 runs a single API process; a shared store
 * (Postgres/Redis) is a later task.
 */
@Injectable()
export class LoginRateLimitService {
  private readonly failures = new Map<string, number[]>();

  /** Returns seconds to wait when the key is already blocked, otherwise null. */
  check(key: string, now: number = Date.now()): number | null {
    const timestamps = this.prune(key, now);
    if (timestamps.length < LOGIN_RATE_LIMIT_MAX_ATTEMPTS) {
      return null;
    }
    return this.retryAfterSeconds(timestamps, now);
  }

  /** Records a failure and returns seconds to wait if the threshold is reached. */
  recordFailure(key: string, now: number = Date.now()): number | null {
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
