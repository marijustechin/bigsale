'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleLogout(): Promise<void> {
    if (pending) {
      return;
    }
    setPending(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // The redirect still clears the local view; the API session expires on its own.
    } finally {
      router.replace('/admin/login');
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={pending}
      className="inline-flex min-h-11 items-center rounded-lg px-3 font-semibold text-ink/70 underline decoration-2 underline-offset-4 disabled:opacity-60"
    >
      {pending ? 'Atsijungiama…' : 'Atsijungti'}
    </button>
  );
}
