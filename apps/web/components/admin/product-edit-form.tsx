'use client';

import {
  formatCentsToEuros,
  parseEuroToCents,
  readErrorResponse,
} from '@bigsale/contracts/client';
import type {
  AdminProductDetail,
  ItemCondition,
  ProductAttribute,
} from '@bigsale/contracts';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { CONDITION_OPTIONS, conditionLabel, formatDateTime } from '../../lib/labels';
import { ProductStatusActions } from './product-status-actions';

const STATUS_LABELS: Record<AdminProductDetail['status'], string> = {
  draft: 'Juodraštis',
  published: 'Paskelbta',
  hidden: 'Paslėpta',
};

function attributesToText(attributes: ProductAttribute[]): string {
  return attributes.map((attribute) => `${attribute.name}: ${attribute.value}`).join('\n');
}

function parseAttributesText(text: string): ProductAttribute[] | null {
  const attributes: ProductAttribute[] = [];
  for (const rawLine of text.split('\n')) {
    const line = rawLine.trim();
    if (!line) {
      continue;
    }
    const separator = line.indexOf(':');
    if (separator <= 0) {
      return null;
    }
    const name = line.slice(0, separator).trim();
    const value = line.slice(separator + 1).trim();
    if (!name || !value) {
      return null;
    }
    attributes.push({ name, value });
  }
  return attributes;
}

export function ProductEditForm({ product }: { product: AdminProductDetail }) {
  const router = useRouter();
  const [title, setTitle] = useState(product.title);
  const [description, setDescription] = useState(product.description);
  const [category, setCategory] = useState(product.category);
  const [condition, setCondition] = useState<ItemCondition | ''>(product.condition ?? '');
  const [conditionNote, setConditionNote] = useState(product.conditionNote ?? '');
  const [price, setPrice] = useState(formatCentsToEuros(product.priceCents));
  const [attributesText, setAttributesText] = useState(attributesToText(product.attributes));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function save(event: React.FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (busy) {
      return;
    }
    setError(null);
    setSaved(false);

    const priceCents = parseEuroToCents(price);
    if (priceCents === null) {
      setError('Kaina turi būti įvesta kaip 12,50.');
      return;
    }
    const attributes = parseAttributesText(attributesText);
    if (attributes === null) {
      setError('Charakteristikos turi būti po vieną eilutėje formatu „Pavadinimas: reikšmė“.');
      return;
    }

    setBusy(true);
    try {
      const response = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}`, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          category,
          condition: condition === '' ? null : condition,
          conditionNote,
          priceCents,
          attributes,
        }),
      });
      if (response.status === 401) {
        window.location.assign(`/admin/login?returnUrl=/admin/products/${product.id}`);
        return;
      }
      if (!response.ok) {
        const parsed = readErrorResponse(await response.json());
        setError(parsed ? parsed.error.message : 'Nepavyko išsaugoti pakeitimų.');
        return;
      }
      setSaved(true);
      router.refresh();
    } catch {
      setError('Nepavyko išsaugoti pakeitimų. Patikrinkite ryšį.');
    } finally {
      setBusy(false);
    }
  }

  const notes = product.internalNotes;

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-ink/15 bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-pop-magenta">
              Katalogo prekė
            </p>
            <h1 className="mt-1 text-3xl font-black tracking-tight">{product.title}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-ink/20 px-3 py-1 text-xs font-bold">
              {STATUS_LABELS[product.status]}
            </span>
            {product.status === 'published' ? (
              <Link
                href={`/prekes/${product.id}`}
                target="_blank"
                className="inline-flex min-h-11 items-center font-bold underline decoration-2 underline-offset-4"
              >
                Peržiūrėti parduotuvėje
              </Link>
            ) : null}
          </div>
        </div>
        <p className="mt-2 text-sm text-ink/60">
          Atnaujinta {formatDateTime(product.updatedAt)} · {product.photoCount}{' '}
          {product.photoCount === 1 ? 'nuotrauka' : 'nuotraukos'}
        </p>
        <div className="mt-4">
          <ProductStatusActions id={product.id} status={product.status} />
        </div>
      </section>

      {product.publicationIssues.length > 0 ? (
        <section
          aria-labelledby="issues-heading"
          className="rounded-2xl border border-pop-magenta/40 bg-pop-magenta/5 p-5"
        >
          <h2 id="issues-heading" className="text-lg font-black">
            Kodėl prekė nepaskelbta
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink/75">
            {product.publicationIssues.map((issue) => (
              <li key={issue}>{issue}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section
        aria-labelledby="photos-heading"
        className="rounded-2xl border border-ink/15 bg-white p-5"
      >
        <h2 id="photos-heading" className="text-lg font-black">
          Nuotraukos
        </h2>
        <p className="mt-1 text-sm text-ink/60">
          Nuotraukos imamos iš įkeltos prekės. Pirmoji – pagrindinė parduotuvėje.
        </p>
        <ol className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {product.photos.map((photo, index) => (
            <li key={photo.id} className="overflow-hidden rounded-xl border border-ink/15">
              <span className="relative block aspect-square">
                <Image
                  src={`/api/admin/items/${product.intakeItemId}/photos/${photo.id}/thumb`}
                  alt={`Prekės nuotrauka ${index + 1}`}
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 45vw, 20vw"
                  className="object-cover"
                />
              </span>
            </li>
          ))}
        </ol>
      </section>

      <form onSubmit={handleSubmit(save)} className="space-y-5" noValidate>
        <section
          aria-labelledby="card-heading"
          className="rounded-2xl border border-ink/15 bg-white p-5"
        >
          <h2 id="card-heading" className="text-lg font-black">
            Parduotuvės kortelė
          </h2>
          <p className="mt-1 text-sm text-ink/60">
            Tai mato pirkėjas. Vidinės AI pastabos žemiau į kortelę nepatenka.
          </p>

          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="product-title" className="text-sm font-bold">
                Pavadinimas
              </label>
              <input
                id="product-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={200}
                required
                className="mt-1 min-h-11 w-full rounded-xl border border-ink/30 bg-paper px-3 text-base"
              />
            </div>

            <div>
              <label htmlFor="product-description" className="text-sm font-bold">
                Aprašymas
              </label>
              <textarea
                id="product-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={6}
                maxLength={8000}
                required
                className="mt-1 w-full rounded-xl border border-ink/30 bg-paper px-3 py-2 text-base"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="product-category" className="text-sm font-bold">
                  Kategorija
                </label>
                <input
                  id="product-category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  maxLength={200}
                  required
                  className="mt-1 min-h-11 w-full rounded-xl border border-ink/30 bg-paper px-3 text-base"
                />
                <p className="mt-1 text-xs text-ink/55">
                  Galima rašyti kelią su „&gt;“, pvz. Avalynė &gt; Sportbačiai.
                </p>
              </div>
              <div>
                <label htmlFor="product-price" className="text-sm font-bold">
                  Kaina, EUR
                </label>
                <input
                  id="product-price"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  inputMode="decimal"
                  required
                  className="mt-1 min-h-11 w-full rounded-xl border border-ink/30 bg-paper px-3 text-base"
                />
                <p className="mt-1 text-xs text-ink/55">
                  Pirkėjas matys {formatCentsToEuros(parseEuroToCents(price) ?? 0)} €.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="product-condition" className="text-sm font-bold">
                  Būklė
                </label>
                <select
                  id="product-condition"
                  value={condition}
                  onChange={(event) =>
                    setCondition(event.target.value as ItemCondition | '')
                  }
                  className="mt-1 min-h-11 w-full rounded-xl border border-ink/30 bg-paper px-3 text-base"
                >
                  <option value="">Nenurodyta</option>
                  {CONDITION_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="product-condition-note" className="text-sm font-bold">
                  Būklės pastaba pirkėjui
                </label>
                <textarea
                  id="product-condition-note"
                  value={conditionNote}
                  onChange={(event) => setConditionNote(event.target.value)}
                  rows={4}
                  maxLength={4000}
                  className="mt-1 w-full rounded-xl border border-ink/30 bg-paper px-3 py-2 text-base"
                />
              </div>
            </div>

            <div>
              <label htmlFor="product-attributes" className="text-sm font-bold">
                Charakteristikos
              </label>
              <textarea
                id="product-attributes"
                value={attributesText}
                onChange={(event) => setAttributesText(event.target.value)}
                rows={6}
                className="mt-1 w-full rounded-xl border border-ink/30 bg-paper px-3 py-2 font-mono text-sm"
              />
              <p className="mt-1 text-xs text-ink/55">
                Viena eilutė – viena charakteristika, formatu „Pavadinimas: reikšmė“.
              </p>
            </div>
          </div>

          {error ? (
            <p role="alert" className="mt-4 text-sm font-semibold text-pop-magenta">
              {error}
            </p>
          ) : null}
          {saved ? (
            <p role="status" className="mt-4 text-sm font-semibold text-ink/70">
              Pakeitimai išsaugoti.
            </p>
          ) : null}

          <button
            type="submit"
            disabled={busy}
            className="mt-5 inline-flex min-h-12 items-center justify-center rounded-xl bg-pop-yellow px-6 text-base font-black text-ink ring-2 ring-ink disabled:opacity-50"
          >
            {busy ? 'Saugoma…' : 'Išsaugoti pakeitimus'}
          </button>
        </section>
      </form>

      <section
        aria-labelledby="internal-heading"
        className="rounded-2xl border border-ink/15 bg-paper p-5"
      >
        <h2 id="internal-heading" className="text-lg font-black">
          Vidinės AI pastabos
        </h2>
        <p className="mt-1 text-sm text-ink/60">
          Ši informacija pirkėjui nerodoma: šaltiniai, kainodaros pagrindimas ir atviri
          klausimai. Saugos įspėjimai rodomi pirkėjo kortelėje.
        </p>

        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-bold">Modelis</dt>
            <dd className="text-ink/70">{notes.modelId ?? 'Nežinoma'}</dd>
          </div>
          <div>
            <dt className="font-bold">Prompto versija</dt>
            <dd className="text-ink/70">{notes.promptVersion ?? 'Nežinoma'}</dd>
          </div>
          <div>
            <dt className="font-bold">Trukmė</dt>
            <dd className="text-ink/70">
              {notes.durationMs === null ? 'Nežinoma' : `${(notes.durationMs / 1000).toFixed(1)} s`}
            </dd>
          </div>
          <div>
            <dt className="font-bold">Kaštas</dt>
            <dd className="text-ink/70">
              {notes.costMicroUsd === null
                ? 'Nežinomas'
                : `$${(notes.costMicroUsd / 1_000_000).toFixed(4)}`}
            </dd>
          </div>
        </dl>

        {notes.blockingIssue ? (
          <div className="mt-4 rounded-xl border border-pop-magenta/40 bg-white p-3">
            <h3 className="text-sm font-black text-pop-magenta">Prekė neparduodama</h3>
            <p className="mt-1 text-sm text-ink/75">{notes.blockingIssue}</p>
          </div>
        ) : null}

        {notes.safetyFlags.length > 0 ? (
          <div className="mt-4 rounded-xl border border-ink/20 bg-pop-yellow/20 p-3">
            <h3 className="text-sm font-black">Saugos įspėjimai (rodomi pirkėjui)</h3>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-ink/75">
              {notes.safetyFlags.map((flag) => (
                <li key={flag}>{flag}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {notes.missingInformation.length > 0 ? (
          <div className="mt-4">
            <h3 className="text-sm font-black">Trūkstama informacija</h3>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-ink/70">
              {notes.missingInformation.map((missing) => (
                <li key={`${missing.field}-${missing.question}`}>
                  <strong>{missing.field}:</strong> {missing.question}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {notes.warnings.length > 0 ? (
          <div className="mt-4">
            <h3 className="text-sm font-black">AI pastabos</h3>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-ink/70">
              {notes.warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <h3 className="text-sm font-black">Kainos šaltinis</h3>
            <p className="mt-1 text-ink/70">
              {notes.priceSuggestion
                ? `${formatCentsToEuros(notes.priceSuggestion.amountCents)} €`
                : 'Nepasiūlyta'}
            </p>
            {notes.priceSourceUrl ? (
              <a
                href={notes.priceSourceUrl}
                target="_blank"
                rel="noreferrer"
                className="break-all text-xs font-semibold underline"
              >
                {notes.priceSourceUrl}
              </a>
            ) : null}
          </div>
          <div>
            <h3 className="text-sm font-black">Identifikacija</h3>
            <p className="mt-1 text-ink/70">
              {notes.identification
                ? `${notes.identification.manufacturer ?? '—'} · ${
                    notes.identification.model ?? 'modelis nežinomas'
                  } · ${notes.identification.confidence}`
                : 'Nėra'}
            </p>
          </div>
        </div>

        {notes.sources.length > 0 ? (
          <div className="mt-4">
            <h3 className="text-sm font-black">Šaltiniai</h3>
            <ul className="mt-1 space-y-1 text-sm">
              {notes.sources.map((source) => (
                <li key={source.url}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                    className="break-all font-semibold underline"
                  >
                    {source.title || source.url}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>

      <p className="text-sm text-ink/60">
        Būklė: {conditionLabel(product.condition)}. Prekė sukurta iš AI kortelės; administratorius
        gali koreguoti ir slėpti.
      </p>
    </div>
  );
}

/** Keeps `onSubmit` type-safe without pulling in extra helpers. */
function handleSubmit(
  save: (event: React.FormEvent<HTMLFormElement>) => Promise<void>,
): (event: React.FormEvent<HTMLFormElement>) => void {
  return (event) => {
    void save(event);
  };
}
