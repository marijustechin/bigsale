import type { Metadata } from 'next';
import { fetchAiMemory } from '../../../../lib/settings';
import { requireAdminSession } from '../../../../lib/session';
import { AiMemoryForm } from '../../../../components/admin/ai-memory-form';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Nustatymai',
};

export default async function AdminSettingsPage() {
  const session = await requireAdminSession('/admin/settings');
  let initialAiMemory = '';
  let loadFailed = false;
  try {
    initialAiMemory = (await fetchAiMemory(session.cookieHeader)).aiMemory;
  } catch {
    loadFailed = true;
  }

  return (
    <main id="turinys" className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-pop-magenta">
          Administravimas
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Nustatymai</h1>
        <p className="mt-3 text-base text-ink/70">
          Vienas tekstas, kuris automatiškai pridedamas prie kiekvienos prekės AI
          užklausos.
        </p>
      </div>

      <section className="rounded-2xl border border-ink/15 bg-white p-5 sm:p-6">
        <AiMemoryForm initialAiMemory={initialAiMemory} loadFailed={loadFailed} />
      </section>
    </main>
  );
}
