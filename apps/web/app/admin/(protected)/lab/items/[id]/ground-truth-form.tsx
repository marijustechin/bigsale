'use client';

import { parseEuroToCents, readErrorResponse } from '@bigsale/contracts/client';
import type { GroundTruth } from '@bigsale/contracts';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

interface AttributeRow {
  key: string;
  name: string;
  value: string;
}

interface SourceRow {
  key: string;
  label: string;
  url: string;
}

let rowCounter = 0;

function nextKey(): string {
  rowCounter += 1;
  return `row-${rowCounter}`;
}

function initialAttributes(groundTruth: GroundTruth | null): AttributeRow[] {
  const rows = Object.entries(groundTruth?.attributes ?? {}).map(([name, value]) => ({
    key: nextKey(),
    name,
    value,
  }));
  return rows.length > 0 ? rows : [{ key: nextKey(), name: '', value: '' }];
}

function initialSources(groundTruth: GroundTruth | null): SourceRow[] {
  const rows = (groundTruth?.priceSources ?? []).map((source) => ({
    key: nextKey(),
    label: source.label,
    url: source.url ?? '',
  }));
  return rows.length > 0 ? rows : [{ key: nextKey(), label: '', url: '' }];
}

export function GroundTruthForm({
  expItemId,
  groundTruth,
  defaultEvaluator,
}: {
  expItemId: string;
  groundTruth: GroundTruth | null;
  defaultEvaluator: string;
}) {
  const router = useRouter();
  const [model, setModel] = useState(groundTruth?.model ?? '');
  const [manufacturer, setManufacturer] = useState(groundTruth?.manufacturer ?? '');
  const [attributes, setAttributes] = useState<AttributeRow[]>(() =>
    initialAttributes(groundTruth),
  );
  const [condition, setCondition] = useState(groundTruth?.condition ?? '');
  const [defects, setDefects] = useState(groundTruth?.defects ?? '');
  const [included, setIncluded] = useState(groundTruth?.included ?? '');
  const [marketPrice, setMarketPrice] = useState(
    groundTruth?.marketPriceCents === null || groundTruth?.marketPriceCents === undefined
      ? ''
      : (groundTruth.marketPriceCents / 100).toFixed(2).replace('.', ','),
  );
  const [sources, setSources] = useState<SourceRow[]>(() => initialSources(groundTruth));
  const [safetyFlags, setSafetyFlags] = useState((groundTruth?.safetyFlags ?? []).join('\n'));
  const [evaluator, setEvaluator] = useState(groundTruth?.evaluator ?? defaultEvaluator);
  const [saving, setSaving] = useState(false);
  const [locking, setLocking] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (saving || locking) {
      return;
    }
    setError(null);
    setSaved(false);

    const trimmedPrice = marketPrice.trim();
    const marketPriceCents = trimmedPrice === '' ? null : parseEuroToCents(trimmedPrice);
    if (trimmedPrice !== '' && marketPriceCents === null) {
      setError('Rinkos kaina turi būti suma, pvz. 12,50.');
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`/api/admin/lab/items/${expItemId}/ground-truth`, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          model: model.trim(),
          manufacturer: manufacturer.trim() === '' ? null : manufacturer.trim(),
          attributes: Object.fromEntries(
            attributes
              .filter((row) => row.name.trim() !== '')
              .map((row) => [row.name.trim(), row.value.trim()]),
          ),
          condition: condition.trim() === '' ? null : condition.trim(),
          defects: defects.trim() === '' ? null : defects.trim(),
          included: included.trim() === '' ? null : included.trim(),
          marketPriceCents,
          priceSources: sources
            .filter((row) => row.label.trim() !== '')
            .map((row) => ({
              label: row.label.trim(),
              url: row.url.trim() === '' ? null : row.url.trim(),
            })),
          safetyFlags: safetyFlags
            .split('\n')
            .map((line) => line.trim())
            .filter((line) => line !== ''),
          evaluator: evaluator.trim(),
        }),
      });
      if (response.status === 401) {
        window.location.assign(`/admin/login?returnUrl=/admin/lab/items/${expItemId}`);
        return;
      }
      if (!response.ok) {
        const parsed = readErrorResponse(await response.json());
        setError(parsed ? parsed.error.message : 'Nepavyko išsaugoti etalono.');
        return;
      }
      setSaved(true);
      router.refresh();
    } catch {
      setError('Nepavyko išsaugoti etalono. Patikrinkite ryšį.');
    } finally {
      setSaving(false);
    }
  }

  async function lock(): Promise<void> {
    if (saving || locking) {
      return;
    }
    if (!window.confirm('Užrakinus etaloną, jo nebebus galima keisti. Užrakinti?')) {
      return;
    }
    setError(null);
    setLocking(true);
    try {
      const response = await fetch(`/api/admin/lab/items/${expItemId}/ground-truth/lock`, {
        method: 'POST',
      });
      if (response.status === 401) {
        window.location.assign(`/admin/login?returnUrl=/admin/lab/items/${expItemId}`);
        return;
      }
      if (!response.ok) {
        const parsed = readErrorResponse(await response.json());
        setError(parsed ? parsed.error.message : 'Nepavyko užrakinti etalono.');
        return;
      }
      router.refresh();
    } catch {
      setError('Nepavyko užrakinti etalono. Patikrinkite ryšį.');
    } finally {
      setLocking(false);
    }
  }

  return (
    <form onSubmit={(event) => void save(event)} className="mt-4 grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="gt-model" className="block text-sm font-bold">
            Modelis <span aria-hidden="true">*</span>
          </label>
          <input
            id="gt-model"
            type="text"
            required
            maxLength={200}
            value={model}
            onChange={(event) => setModel(event.target.value)}
            className="mt-1 min-h-11 w-full rounded-xl border border-ink/25 bg-paper px-3 text-base"
          />
        </div>
        <div>
          <label htmlFor="gt-manufacturer" className="block text-sm font-bold">
            Gamintojas
          </label>
          <input
            id="gt-manufacturer"
            type="text"
            maxLength={200}
            value={manufacturer}
            onChange={(event) => setManufacturer(event.target.value)}
            className="mt-1 min-h-11 w-full rounded-xl border border-ink/25 bg-paper px-3 text-base"
          />
        </div>
      </div>

      <fieldset className="rounded-xl border border-ink/15 p-3">
        <legend className="px-1 text-sm font-bold">Pagrindiniai atributai</legend>
        <div className="grid gap-2">
          {attributes.map((row, index) => (
            <div key={row.key} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
              <label className="text-sm">
                <span className="sr-only">Atributo {index + 1} pavadinimas</span>
                <input
                  type="text"
                  value={row.name}
                  maxLength={100}
                  placeholder="Pavadinimas"
                  onChange={(event) =>
                    setAttributes((current) =>
                      current.map((item) =>
                        item.key === row.key ? { ...item, name: event.target.value } : item,
                      ),
                    )
                  }
                  className="min-h-11 w-full rounded-xl border border-ink/25 bg-paper px-3 text-base"
                />
              </label>
              <label className="text-sm">
                <span className="sr-only">Atributo {index + 1} reikšmė</span>
                <input
                  type="text"
                  value={row.value}
                  maxLength={300}
                  placeholder="Reikšmė"
                  onChange={(event) =>
                    setAttributes((current) =>
                      current.map((item) =>
                        item.key === row.key ? { ...item, value: event.target.value } : item,
                      ),
                    )
                  }
                  className="min-h-11 w-full rounded-xl border border-ink/25 bg-paper px-3 text-base"
                />
              </label>
              <button
                type="button"
                onClick={() =>
                  setAttributes((current) => current.filter((item) => item.key !== row.key))
                }
                className="min-h-11 rounded-xl border border-ink/25 px-3 text-sm font-bold"
              >
                Šalinti
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() =>
            setAttributes((current) => [...current, { key: nextKey(), name: '', value: '' }])
          }
          className="mt-2 min-h-11 rounded-xl border border-ink/25 px-3 text-sm font-bold"
        >
          Pridėti atributą
        </button>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="gt-condition" className="block text-sm font-bold">
            Fizinė būklė
          </label>
          <input
            id="gt-condition"
            type="text"
            maxLength={200}
            value={condition}
            onChange={(event) => setCondition(event.target.value)}
            className="mt-1 min-h-11 w-full rounded-xl border border-ink/25 bg-paper px-3 text-base"
          />
        </div>
        <div>
          <label htmlFor="gt-price" className="block text-sm font-bold">
            Orientacinė rinkos kaina, €
          </label>
          <input
            id="gt-price"
            type="text"
            inputMode="decimal"
            value={marketPrice}
            onChange={(event) => setMarketPrice(event.target.value)}
            placeholder="pvz. 12,50"
            className="mt-1 min-h-11 w-full rounded-xl border border-ink/25 bg-paper px-3 text-base"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="gt-defects" className="block text-sm font-bold">
            Defektai / trūkumai
          </label>
          <textarea
            id="gt-defects"
            rows={3}
            maxLength={2000}
            value={defects}
            onChange={(event) => setDefects(event.target.value)}
            className="mt-1 w-full rounded-xl border border-ink/25 bg-paper px-3 py-2 text-base"
          />
        </div>
        <div>
          <label htmlFor="gt-included" className="block text-sm font-bold">
            Komplektacija
          </label>
          <textarea
            id="gt-included"
            rows={3}
            maxLength={2000}
            value={included}
            onChange={(event) => setIncluded(event.target.value)}
            className="mt-1 w-full rounded-xl border border-ink/25 bg-paper px-3 py-2 text-base"
          />
        </div>
      </div>

      <fieldset className="rounded-xl border border-ink/15 p-3">
        <legend className="px-1 text-sm font-bold">Kainos šaltiniai</legend>
        <div className="grid gap-2">
          {sources.map((row) => (
            <div key={row.key} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
              <label className="text-sm">
                <span className="sr-only">Šaltinio pavadinimas</span>
                <input
                  type="text"
                  value={row.label}
                  maxLength={200}
                  placeholder="Šaltinis, pvz. Skelbiu.lt"
                  onChange={(event) =>
                    setSources((current) =>
                      current.map((item) =>
                        item.key === row.key ? { ...item, label: event.target.value } : item,
                      ),
                    )
                  }
                  className="min-h-11 w-full rounded-xl border border-ink/25 bg-paper px-3 text-base"
                />
              </label>
              <label className="text-sm">
                <span className="sr-only">Šaltinio nuoroda</span>
                <input
                  type="url"
                  value={row.url}
                  maxLength={500}
                  placeholder="https:// (neprivaloma)"
                  onChange={(event) =>
                    setSources((current) =>
                      current.map((item) =>
                        item.key === row.key ? { ...item, url: event.target.value } : item,
                      ),
                    )
                  }
                  className="min-h-11 w-full rounded-xl border border-ink/25 bg-paper px-3 text-base"
                />
              </label>
              <button
                type="button"
                onClick={() =>
                  setSources((current) => current.filter((item) => item.key !== row.key))
                }
                className="min-h-11 rounded-xl border border-ink/25 px-3 text-sm font-bold"
              >
                Šalinti
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setSources((current) => [...current, { key: nextKey(), label: '', url: '' }])}
          className="mt-2 min-h-11 rounded-xl border border-ink/25 px-3 text-sm font-bold"
        >
          Pridėti šaltinį
        </button>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="gt-safety" className="block text-sm font-bold">
            Saugos vėliavos (po vieną eilutėje)
          </label>
          <textarea
            id="gt-safety"
            rows={3}
            value={safetyFlags}
            onChange={(event) => setSafetyFlags(event.target.value)}
            className="mt-1 w-full rounded-xl border border-ink/25 bg-paper px-3 py-2 text-base"
          />
        </div>
        <div>
          <label htmlFor="gt-evaluator" className="block text-sm font-bold">
            Kas fiksavo etaloną
          </label>
          <input
            id="gt-evaluator"
            type="text"
            required
            maxLength={200}
            value={evaluator}
            onChange={(event) => setEvaluator(event.target.value)}
            className="mt-1 min-h-11 w-full rounded-xl border border-ink/25 bg-paper px-3 text-base"
          />
          <p className="mt-1 text-xs text-ink/60">
            Etaloną fiksuoja nuo prompt autoriaus nepriklausomas žmogus.
          </p>
        </div>
      </div>

      {error ? (
        <p role="alert" className="text-sm font-semibold text-pop-magenta">
          {error}
        </p>
      ) : null}
      {saved ? (
        <p role="status" aria-live="polite" className="text-sm font-semibold text-ink">
          Etalonas išsaugotas. Užrakinkite jį prieš paleisdami AI.
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={saving || locking || model.trim() === ''}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-pop-yellow px-5 font-black text-ink ring-2 ring-ink disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? 'Saugoma…' : 'Išsaugoti etaloną'}
        </button>
        <button
          type="button"
          onClick={() => void lock()}
          disabled={saving || locking || model.trim() === ''}
          className="inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-ink px-5 font-black disabled:cursor-not-allowed disabled:opacity-60"
        >
          {locking ? 'Rakinama…' : 'Užrakinti etaloną'}
        </button>
      </div>
      <p className="text-xs text-ink/60">
        Užrakinimas negrįžtamas. Etalonas niekada nesiunčiamas AI.
      </p>
    </form>
  );
}
