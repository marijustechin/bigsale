'use client';

import {
  parseEuroToCents,
  readCreateItemResponse,
  readErrorResponse,
} from '@bigsale/contracts/client';
import type { CreateItemResponse, ItemCondition } from '@bigsale/contracts';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CONDITION_OPTIONS } from '../../../../../lib/labels';

const MAX_PHOTOS = 8;
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

type SubmitMode = 'stay' | 'next';
type Phase = 'idle' | 'uploading' | 'processing';

interface SelectedPhoto {
  id: string;
  file: File;
  previewUrl: string;
}

interface FormError {
  message: string;
  fields?: Record<string, string>;
}

interface UploadResponse {
  status: number;
  body: unknown;
}

function generateUuidV4(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x40;
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function uploadWithProgress(
  formData: FormData,
  idempotencyKey: string,
  onProgress: (loaded: number, total: number) => void,
  onUploadComplete: () => void,
): Promise<UploadResponse> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/admin/items');
    xhr.responseType = 'text';
    xhr.timeout = 180_000;
    xhr.setRequestHeader('Idempotency-Key', idempotencyKey);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(event.loaded, event.total);
      }
    };
    xhr.upload.onload = () => {
      onUploadComplete();
    };
    xhr.onload = () => {
      let body: unknown = null;
      if (xhr.responseText) {
        try {
          body = JSON.parse(xhr.responseText);
        } catch {
          body = null;
        }
      }
      resolve({ status: xhr.status, body });
    };
    xhr.onerror = () => reject(new Error('network'));
    xhr.ontimeout = () => reject(new Error('timeout'));
    xhr.send(formData);
  });
}

function estimateUploadedCount(ratio: number, photos: SelectedPhoto[]): number {
  const totalBytes = photos.reduce((sum, photo) => sum + photo.file.size, 0);
  if (totalBytes === 0) {
    return 0;
  }
  const sentBytes = ratio * totalBytes;
  let sent = 0;
  let count = 0;
  for (const photo of photos) {
    sent += photo.file.size;
    if (sent <= sentBytes) {
      count += 1;
    } else {
      break;
    }
  }
  return count;
}

export function IntakeForm() {
  const router = useRouter();
  const [photos, setPhotos] = useState<SelectedPhoto[]>([]);
  const [barcode, setBarcode] = useState('');
  const [condition, setCondition] = useState<'' | ItemCondition>('');
  const [physicalCheck, setPhysicalCheck] = useState('');
  const [cost, setCost] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [progress, setProgress] = useState(0);
  const [uploadedCount, setUploadedCount] = useState(0);
  const [error, setError] = useState<FormError | null>(null);
  const [result, setResult] = useState<CreateItemResponse | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [focusCameraSignal, setFocusCameraSignal] = useState(0);

  const idempotencyKey = useRef<string>(generateUuidV4());
  const cameraInput = useRef<HTMLInputElement>(null);
  const galleryInput = useRef<HTMLInputElement>(null);
  const cameraButton = useRef<HTMLButtonElement>(null);
  const objectUrls = useRef<Set<string>>(new Set());

  const uploading = phase !== 'idle';

  useEffect(() => {
    const urls = objectUrls.current;
    return () => {
      for (const url of urls) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  useEffect(() => {
    if (focusCameraSignal > 0) {
      cameraButton.current?.focus();
    }
  }, [focusCameraSignal]);

  function addFiles(fileList: FileList | null): void {
    if (!fileList || fileList.length === 0) {
      return;
    }

    const messages: string[] = [];
    const accepted: SelectedPhoto[] = [];
    const seen = new Set(
      photos.map((photo) => `${photo.file.name}:${photo.file.size}:${photo.file.lastModified}`),
    );

    for (const file of Array.from(fileList)) {
      if (photos.length + accepted.length >= MAX_PHOTOS) {
        messages.push(`Daugiausia ${MAX_PHOTOS} nuotraukų vienai prekei.`);
        break;
      }
      if (!ACCEPTED_TYPES.has(file.type)) {
        messages.push(`„${file.name}“ formatas nepalaikomas. Naudokite JPEG, PNG arba WebP.`);
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        messages.push(`„${file.name}“ didesnis nei 10 MB.`);
        continue;
      }
      const signature = `${file.name}:${file.size}:${file.lastModified}`;
      if (seen.has(signature)) {
        messages.push(`„${file.name}“ jau pasirinkta.`);
        continue;
      }
      seen.add(signature);
      const previewUrl = URL.createObjectURL(file);
      objectUrls.current.add(previewUrl);
      accepted.push({ id: generateUuidV4(), file, previewUrl });
    }

    if (accepted.length > 0) {
      setPhotos((current) => [...current, ...accepted]);
    }
    setError(messages.length > 0 ? { message: messages.join(' ') } : null);
  }

  function removePhoto(photo: SelectedPhoto): void {
    URL.revokeObjectURL(photo.previewUrl);
    objectUrls.current.delete(photo.previewUrl);
    setPhotos((current) => current.filter((item) => item.id !== photo.id));
  }

  function movePhoto(index: number, direction: -1 | 1): void {
    setPhotos((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) {
        return current;
      }
      const next = [...current];
      const moved = next[index];
      const displaced = next[target];
      if (!moved || !displaced) {
        return current;
      }
      next[index] = displaced;
      next[target] = moved;
      return next;
    });
  }

  function clearForm(): void {
    for (const photo of photos) {
      URL.revokeObjectURL(photo.previewUrl);
      objectUrls.current.delete(photo.previewUrl);
    }
    setPhotos([]);
    setBarcode('');
    setCondition('');
    setPhysicalCheck('');
    setCost('');
    setProgress(0);
    setUploadedCount(0);
    setPhase('idle');
    setError(null);
    idempotencyKey.current = generateUuidV4();
  }

  async function submit(mode: SubmitMode): Promise<void> {
    if (uploading) {
      return;
    }
    setError(null);
    setNotice(null);

    if (photos.length === 0) {
      setError({
        message: 'Pridėkite bent vieną nuotrauką.',
        fields: { photos: 'Reikia bent vienos nuotraukos.' },
      });
      cameraButton.current?.focus();
      return;
    }

    const costValue = cost.trim();
    let costCents: number | null = null;
    if (costValue.length > 0) {
      costCents = parseEuroToCents(costValue);
      if (costCents === null) {
        setError({
          message: 'Savikaina įveskite eurais, pvz. 12,50.',
          fields: { costCents: 'Neteisinga savikaina.' },
        });
        return;
      }
    }

    const formData = new FormData();
    if (barcode.trim()) {
      formData.append('barcode', barcode.trim());
    }
    if (condition) {
      formData.append('condition', condition);
    }
    if (physicalCheck.trim()) {
      formData.append('physicalCheck', physicalCheck.trim());
    }
    if (costCents !== null) {
      formData.append('costCents', String(costCents));
    }
    for (const photo of photos) {
      formData.append('photos', photo.file, photo.file.name);
    }

    setPhase('uploading');
    setProgress(0);
    setUploadedCount(0);
    setResult(null);

    try {
      const response = await uploadWithProgress(
        formData,
        idempotencyKey.current,
        (loaded, total) => {
          const ratio = total > 0 ? loaded / total : 0;
          setProgress(Math.round(ratio * 100));
          setUploadedCount(estimateUploadedCount(ratio, photos));
        },
        () => {
          setPhase('processing');
          setProgress(100);
          setUploadedCount(photos.length);
        },
      );

      if (response.status === 401) {
        window.location.assign('/admin/login?returnUrl=/admin/items/new');
        return;
      }

      if (response.status === 200 || response.status === 201) {
        const parsed = readCreateItemResponse(response.body);
        if (!parsed) {
          setPhase('idle');
          setError({
            message: 'API grąžino netikėtą atsakymą. Patikrinkite prekių sąrašą.',
          });
          return;
        }
        setPhase('idle');
        setProgress(100);
        setUploadedCount(parsed.photos.length);

        if (mode === 'stay') {
          router.push(`/admin/items/${parsed.id}`);
          return;
        }

        const uploadedId = parsed.id;
        clearForm();
        setResult(parsed);
        setNotice(
          `Prekė įkelta (${parsed.photos.length} nuotr.). Galite fotografuoti kitą. ID ${uploadedId.slice(0, 8)}.`,
        );
        setFocusCameraSignal((value) => value + 1);
        return;
      }

      const parsedError = readErrorResponse(response.body);
      setPhase('idle');
      setError(
        parsedError
          ? {
              message: parsedError.error.message,
              fields: parsedError.error.fields,
            }
          : { message: 'Įkėlimas nepavyko. Bandykite dar kartą.' },
      );
    } catch {
      setPhase('idle');
      setError({
        message:
          'Nepavyko įkelti. Patikrinkite ryšį ir bandykite dar kartą. Pasirinktos nuotraukos išsaugotos.',
      });
    }
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    void submit('stay');
  }

  return (
    <form onSubmit={handleFormSubmit} className="space-y-5" noValidate>
      <section
        aria-labelledby="photos-heading"
        className="rounded-2xl border border-ink/15 bg-white p-5 sm:p-6"
      >
        <h2 id="photos-heading" className="text-xl font-black tracking-tight">
          Nuotraukos
        </h2>
        <p className="mt-1 text-sm text-ink/70">
          Pirmoji nuotrauka bus pagrindinė. Formatai: JPEG, PNG, WebP; iki 10 MB vienas failas.
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            ref={cameraButton}
            type="button"
            onClick={() => cameraInput.current?.click()}
            disabled={uploading}
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-pop-yellow px-5 text-base font-black text-ink ring-2 ring-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            Fotografuoti
          </button>
          <button
            type="button"
            onClick={() => galleryInput.current?.click()}
            disabled={uploading}
            className="inline-flex min-h-12 items-center justify-center rounded-xl border-2 border-ink bg-white px-5 text-base font-bold text-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            Pasirinkti iš galerijos
          </button>
          <input
            ref={cameraInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            className="hidden"
            tabIndex={-1}
            aria-hidden
            onChange={(event) => {
              addFiles(event.target.files);
              event.target.value = '';
            }}
          />
          <input
            ref={galleryInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
            tabIndex={-1}
            aria-hidden
            onChange={(event) => {
              addFiles(event.target.files);
              event.target.value = '';
            }}
          />
        </div>

        {error?.fields?.photos ? (
          <p className="mt-3 text-sm font-semibold text-pop-magenta">{error.fields.photos}</p>
        ) : null}

        {photos.length === 0 ? (
          <p className="mt-5 rounded-xl bg-paper p-4 text-base text-ink/70">
            Dar nepasirinkta nuotraukų. Pradėkite nuo „Fotografuoti“ arba „Pasirinkti iš
            galerijos“.
          </p>
        ) : (
          <ol className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {photos.map((photo, index) => (
              <li
                key={photo.id}
                className="overflow-hidden rounded-xl border border-ink/15 bg-paper"
              >
                <div className="relative aspect-square bg-ink/5">
                  <Image
                    src={photo.previewUrl}
                    alt={`Nuotrauka ${index + 1}`}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 45vw, 30vw"
                    className="object-cover"
                  />
                  {index === 0 ? (
                    <span className="absolute left-2 top-2 rounded-full bg-pop-yellow px-2 py-0.5 text-xs font-bold text-ink ring-1 ring-ink">
                      Pagrindinė
                    </span>
                  ) : null}
                </div>
                <div className="p-2">
                  <p className="text-xs font-bold text-ink/70">Nuotrauka {index + 1}</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    <button
                      type="button"
                      onClick={() => movePhoto(index, -1)}
                      disabled={index === 0 || uploading}
                      aria-label={`Aukštyn: nuotrauka ${index + 1}`}
                      className="inline-flex min-h-11 items-center justify-center rounded-lg border border-ink/30 bg-white px-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Aukštyn
                    </button>
                    <button
                      type="button"
                      onClick={() => movePhoto(index, 1)}
                      disabled={index === photos.length - 1 || uploading}
                      aria-label={`Žemyn: nuotrauka ${index + 1}`}
                      className="inline-flex min-h-11 items-center justify-center rounded-lg border border-ink/30 bg-white px-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Žemyn
                    </button>
                    <button
                      type="button"
                      onClick={() => removePhoto(photo)}
                      disabled={uploading}
                      aria-label={`Pašalinti: nuotrauka ${index + 1}`}
                      className="inline-flex min-h-11 items-center justify-center rounded-lg border border-pop-magenta px-2 text-sm font-bold text-pop-magenta disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Šalinti
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}

        <div className="mt-5 border-t border-ink/15 pt-4">
          <label htmlFor="item-physical-check" className="block text-sm font-bold">
            Pastaba apie prekę
          </label>
          <textarea
            id="item-physical-check"
            value={physicalCheck}
            onChange={(event) => setPhysicalCheck(event.target.value)}
            maxLength={2000}
            rows={3}
            placeholder="pvz. dydis 42 (taip pat turiu 42,5); keptuvės skersmuo 28 cm; talpa 1,7 l"
            aria-describedby="item-physical-check-help"
            className="mt-1 block w-full rounded-xl border border-ink/30 bg-white px-3 py-2 text-base"
          />
          <p id="item-physical-check-help" className="mt-1 text-xs text-ink/60">
            Dydis, matmuo, talpa, komplektacija – ką žinai ir ko nesimato nuotraukose. Šie duomenys
            siunčiami AI aprašymui ir kainai.
          </p>
          {error?.fields?.physicalCheck ? (
            <p className="mt-1 text-sm font-semibold text-pop-magenta">
              {error.fields.physicalCheck}
            </p>
          ) : null}
        </div>
      </section>

      <details className="rounded-2xl border border-ink/15 bg-white p-5 sm:p-6">
        <summary className="flex min-h-11 cursor-pointer items-center text-base font-black">
          Papildoma informacija (neprivaloma)
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="item-barcode" className="block text-sm font-bold">
              Barkodas
            </label>
            <input
              id="item-barcode"
              value={barcode}
              onChange={(event) => setBarcode(event.target.value)}
              maxLength={64}
              autoComplete="off"
              className="mt-1 block min-h-11 w-full rounded-xl border border-ink/30 bg-white px-3 text-base"
            />
            {error?.fields?.barcode ? (
              <p className="mt-1 text-sm font-semibold text-pop-magenta">
                {error.fields.barcode}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="item-condition" className="block text-sm font-bold">
              Būklė
            </label>
            <select
              id="item-condition"
              value={condition}
              onChange={(event) => setCondition(event.target.value as '' | ItemCondition)}
              className="mt-1 block min-h-11 w-full rounded-xl border border-ink/30 bg-white px-3 text-base"
            >
              <option value="">Nenurodyta</option>
              {CONDITION_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {error?.fields?.condition ? (
              <p className="mt-1 text-sm font-semibold text-pop-magenta">
                {error.fields.condition}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="item-cost" className="block text-sm font-bold">
              Savikaina, EUR
            </label>
            <input
              id="item-cost"
              value={cost}
              onChange={(event) => setCost(event.target.value)}
              inputMode="decimal"
              placeholder="pvz. 12,50"
              aria-describedby="item-cost-help"
              className="mt-1 block min-h-11 w-full rounded-xl border border-ink/30 bg-white px-3 text-base"
            />
            <p id="item-cost-help" className="mt-1 text-xs text-ink/60">
              Įveskite eurais su 2 skaitmenimis po kablelio; sistema saugo centais.
            </p>
            {error?.fields?.costCents ? (
              <p className="mt-1 text-sm font-semibold text-pop-magenta">
                {error.fields.costCents}
              </p>
            ) : null}
          </div>
        </div>
      </details>

      <div aria-live="polite" className="space-y-3">
        {uploading ? (
          <div className="rounded-2xl border border-ink/15 bg-white p-4">
            <p className="text-base font-bold">
              {phase === 'uploading'
                ? `Siunčiama ${progress}% · įkelta ${uploadedCount}/${photos.length}`
                : `Apdorojama… įkelta ${photos.length}/${photos.length}`}
            </p>
            <progress
              className="mt-2 h-3 w-full"
              value={phase === 'processing' ? 100 : progress}
              max={100}
            >
              {progress}%
            </progress>
          </div>
        ) : null}

        {error ? (
          <div role="alert" className="rounded-2xl border border-pop-magenta/40 bg-white p-4">
            <p className="text-base font-bold text-pop-magenta">{error.message}</p>
            <p className="mt-1 text-sm text-ink/70">
              Pasirinktos nuotraukos ir laukai išsaugoti. Pataisykite ir bandykite dar kartą.
            </p>
          </div>
        ) : null}

        {notice ? (
          <div role="status" className="rounded-2xl border border-pop-blue/40 bg-white p-4">
            <p className="text-base font-bold">{notice}</p>
            {result ? (
              <Link
                href={`/admin/items/${result.id}`}
                className="mt-2 inline-flex min-h-11 items-center font-bold underline decoration-pop-blue decoration-2 underline-offset-4"
              >
                Atidaryti įkeltos prekės būseną
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          disabled={uploading}
          className="inline-flex min-h-12 flex-1 items-center justify-center rounded-xl bg-pop-yellow px-5 text-base font-black text-ink ring-2 ring-ink disabled:cursor-not-allowed disabled:opacity-60"
        >
          {uploading ? 'Įkeliama…' : 'Įkelti'}
        </button>
        <button
          type="button"
          onClick={() => void submit('next')}
          disabled={uploading}
          className="inline-flex min-h-12 flex-1 items-center justify-center rounded-xl border-2 border-ink bg-white px-5 text-base font-bold text-ink disabled:cursor-not-allowed disabled:opacity-60"
        >
          Įkelti ir pridėti kitą
        </button>
      </div>
    </form>
  );
}
