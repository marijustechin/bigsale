'use client';

import { readErrorResponse } from '@bigsale/contracts/client';
import { useState, type FormEvent } from 'react';

export function LoginForm({ returnUrl, notice }: { returnUrl: string; notice?: string | null }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (submitting) {
      return;
    }
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (response.status === 200) {
        // The browser now has the session cookie. A full document navigation
        // makes the server render the protected layout with that cookie instead
        // of reusing the pre-login client Router Cache (which can leave an empty
        // admin shell until a manual refresh).
        window.location.replace(returnUrl);
        return;
      }

      if (response.status === 429) {
        const retryAfter = response.headers.get('retry-after');
        const seconds = retryAfter ? Number(retryAfter) : null;
        setError(
          seconds && Number.isFinite(seconds) && seconds > 0
            ? `Per daug bandymų. Bandykite po ${Math.ceil(seconds / 60)} min.`
            : 'Per daug bandymų. Bandykite vėliau.',
        );
        return;
      }

      const parsed = readErrorResponse(await response.json());
      setError(
        parsed
          ? parsed.error.message
          : 'Nepavyko prisijungti. Patikrinkite duomenis ir bandykite dar kartą.',
      );
    } catch {
      setError('Nepavyko prisijungti. Patikrinkite ryšį ir bandykite dar kartą.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
      <div>
        <label htmlFor="login-email" className="block text-sm font-bold">
          El. paštas
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-1 block min-h-11 w-full rounded-xl border border-ink/30 bg-white px-3 text-base"
        />
      </div>

      <div>
        <label htmlFor="login-password" className="block text-sm font-bold">
          Slaptažodis
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-1 block min-h-11 w-full rounded-xl border border-ink/30 bg-white px-3 text-base"
        />
      </div>

      <div aria-live="polite">
        {notice && !error ? (
          <p role="status" className="mb-3 rounded-xl border border-pop-blue/40 bg-paper p-3 text-sm font-semibold">
            {notice}
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="rounded-xl bg-pop-magenta/10 p-3 text-sm font-semibold">
            {error}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-pop-yellow px-5 text-base font-black text-ink ring-2 ring-ink disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? 'Jungiamasi…' : 'Prisijungti'}
      </button>
    </form>
  );
}
