import { HttpException } from '@nestjs/common';
import { ERROR_CODES } from '@bigsale/contracts';

export interface ApiHttpErrorOptions {
  fields?: Record<string, string>;
  retryAfterSeconds?: number;
}

/**
 * Structured API error. The global exception filter serialises `code`,
 * `message`, `requestId` and optional `fields` exactly like the BS-002 shape.
 */
export class ApiHttpError extends HttpException {
  readonly code: string;
  readonly retryAfterSeconds?: number;

  constructor(status: number, code: string, message: string, options: ApiHttpErrorOptions = {}) {
    super(
      {
        code,
        message,
        ...(options.fields ? { fields: options.fields } : {}),
      },
      status,
    );
    this.code = code;
    this.retryAfterSeconds = options.retryAfterSeconds;
  }
}

export const apiErrors = {
  unauthorized: (): ApiHttpError =>
    new ApiHttpError(401, ERROR_CODES.UNAUTHORIZED, 'Reikia prisijungti.'),
  invalidCredentials: (): ApiHttpError =>
    new ApiHttpError(
      401,
      ERROR_CODES.UNAUTHORIZED,
      'Neteisingas el. paštas arba slaptažodis.',
    ),
  csrfRejected: (): ApiHttpError =>
    new ApiHttpError(403, ERROR_CODES.CSRF_REJECTED, 'Užklausa atmesta dėl saugumo.'),
  rateLimited: (retryAfterSeconds: number): ApiHttpError =>
    new ApiHttpError(429, ERROR_CODES.RATE_LIMITED, 'Per daug bandymų. Bandykite vėliau.', {
      retryAfterSeconds,
    }),
  validation: (fields: Record<string, string>, message = 'Neteisingi užklausos duomenys.'): ApiHttpError =>
    new ApiHttpError(400, ERROR_CODES.VALIDATION_ERROR, message, { fields }),
  unsupportedMedia: (message = 'Failo formatas nepalaikomas.'): ApiHttpError =>
    new ApiHttpError(415, ERROR_CODES.UNSUPPORTED_MEDIA_TYPE, message),
  payloadTooLarge: (message = 'Failai per dideli.'): ApiHttpError =>
    new ApiHttpError(413, ERROR_CODES.PAYLOAD_TOO_LARGE, message),
  duplicatePhoto: (): ApiHttpError =>
    new ApiHttpError(400, ERROR_CODES.DUPLICATE_PHOTO, 'Ta pati nuotrauka įkelta dukart.'),
  notFound: (): ApiHttpError => new ApiHttpError(404, ERROR_CODES.NOT_FOUND, 'Įrašas nerastas.'),
  idempotencyKeyRequired: (): ApiHttpError =>
    new ApiHttpError(
      400,
      ERROR_CODES.IDEMPOTENCY_KEY_REQUIRED,
      'Trūksta Idempotency-Key antraštės.',
    ),
  processingFailed: (): ApiHttpError =>
    new ApiHttpError(
      503,
      ERROR_CODES.PROCESSING_FAILED,
      'Nepavyko pradėti apdorojimo. Bandykite dar kartą.',
    ),
  intakeItemNotReady: (): ApiHttpError =>
    new ApiHttpError(
      409,
      ERROR_CODES.INTAKE_ITEM_NOT_READY,
      'Prekė dar neparuošta eksperimentui – nuotraukos turi būti apdorotos.',
    ),
  experimentItemExists: (): ApiHttpError =>
    new ApiHttpError(
      409,
      ERROR_CODES.EXPERIMENT_ITEM_EXISTS,
      'Šiai prekei eksperimentas jau sukurtas.',
    ),
  groundTruthAlreadyLocked: (): ApiHttpError =>
    new ApiHttpError(
      409,
      ERROR_CODES.GROUND_TRUTH_ALREADY_LOCKED,
      'Etalonas užrakintas ir nebegali būti keičiamas.',
    ),
  runNotFound: (): ApiHttpError =>
    new ApiHttpError(404, ERROR_CODES.RUN_NOT_FOUND, 'Paleidimas nerastas.'),
  runNotEvaluable: (): ApiHttpError =>
    new ApiHttpError(
      409,
      ERROR_CODES.RUN_NOT_EVALUABLE,
      'Vertinti galima tik sėkmingai pasibaigusį paleidimą.',
    ),
  runNotReviewable: (): ApiHttpError =>
    new ApiHttpError(
      409,
      ERROR_CODES.RUN_NOT_REVIEWABLE,
      'Priimti arba komentuoti galima tik sėkmingai pasibaigusį paleidimą.',
    ),
  catalogSourceNotFound: (): ApiHttpError =>
    new ApiHttpError(
      409,
      ERROR_CODES.CATALOG_SOURCE_NOT_FOUND,
      'Nėra sėkmingo AI rezultato, iš kurio būtų galima sukurti prekę.',
    ),
  productNotPublishable: (issues: string[]): ApiHttpError =>
    new ApiHttpError(
      409,
      ERROR_CODES.PRODUCT_NOT_PUBLISHABLE,
      `Prekės publikuoti negalima: ${issues.join(' ')}`,
      { fields: { publication: issues.join(' ') } },
    ),
  productAlreadyPublished: (): ApiHttpError =>
    new ApiHttpError(
      409,
      ERROR_CODES.PRODUCT_ALREADY_PUBLISHED,
      'Prekė jau paskelbta parduotuvėje.',
    ),
  productManuallyEdited: (): ApiHttpError =>
    new ApiHttpError(
      409,
      ERROR_CODES.PRODUCT_MANUALLY_EDITED,
      'Prekė koreguota rankiniu būdu – AI rezultatas neperrašys pakeitimų.',
    ),
};
