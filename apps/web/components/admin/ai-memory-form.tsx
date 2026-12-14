'use client';

import { AI_MEMORY_MAX_LENGTH, readErrorResponse } from '@bigsale/contracts/client';
import { useState, type FormEvent } from 'react';

export function AiMemoryForm({
  initialAiMemory,
  loadFailed,
}: {
  initialAiMemory: string;
  loadFailed: boolean;
}) {
  const [aiMemory, setAiMemory] = useState(initialAiMemory);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (saving) {
      return;
    }
    setError(null);
    setSaved(false);
    setSaving(true);

    try {
      const response = await fetch('/api/admin/settings/ai-memory', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ aiMemory }),
      });

      if (!response.ok) {
        const parsed = readErrorResponse(await response.json().catch(() => null));
        setError(parsed?.error.message ?? 'Nepavyko išsaugoti AI atminties.');
        return;
      }

      setSaved(true);
    } catch {
      setError('Nepavyko išsaugoti AI atminties. Patikrinkite ryšį.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <div>
        <label htmlFor="ai-memory" className="block text-sm font-bold">
          AI atmintis
        </label>
        <p id="ai-memory-help" className="mt-1 text-sm text-ink/60">
          Šis tekstas pridedamas prie kiekvienos prekės AI apdorojimo užklausos.
          Pakeitimai įsigalioja iš karto.
        </p>
        {loadFailed ? (
          <p className="mt-2 rounded-xl bg-pop-magenta/10 p-3 text-sm font-semibold">
            Nepavyko įkelti dabartinės AI atminties. Galite įrašyti naują tekstą ir
            išsaugoti.
          </p>
        ) : null}
        <textarea
          id="ai-memory"
          value={aiMemory}
          onChange={(event) => {
            setAiMemory(event.target.value);
            setSaved(false);
          }}
          maxLength={AI_MEMORY_MAX_LENGTH}
          rows={10}
          aria-describedby="ai-memory-help ai-memory-count"
          className="mt-2 block w-full rounded-xl border border-ink/30 bg-white p-3 text-base"
        />
        <p id="ai-memory-count" className="mt-1 text-right text-xs text-ink/60">
          {aiMemory.length} / {AI_MEMORY_MAX_LENGTH}
        </p>
      </div>

      <div aria-live="polite" className="space-y-2">
        {error ? (
          <p role="alert" className="rounded-xl bg-pop-magenta/10 p-3 text-sm font-semibold">
            {error}
          </p>
        ) : null}
        {saved ? (
          <p role="status" className="rounded-xl border border-pop-blue/40 bg-paper p-3 text-sm font-semibold">
            Išsaugota. Pakeitimai įsigalioja iš karto.
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex min-h-12 items-center justify-center rounded-xl bg-pop-yellow px-5 text-base font-black text-ink ring-2 ring-ink disabled:cursor-not-allowed disabled:opacity-60"
      >
        {saving ? 'Saugoma…' : 'Išsaugoti'}
      </button>
    </form>
  );
}
