import {
  BadRequestException,
  Injectable,
  type ArgumentMetadata,
  type PipeTransform,
} from '@nestjs/common';
import type { z } from 'zod';

interface ZodSchemaHost {
  schema?: z.ZodType;
}

/**
 * Validates a parameter against a Zod schema and converts it to typed output.
 *
 * Prefer the explicit form because esbuild-based runners (tsx/vitest) do not
 * emit decorator metadata, so `metadata.metatype` is not reliable there:
 *
 *   @Body(new ZodValidationPipe(LoginRequestSchema)) body: LoginRequest
 *
 * The class-based `static schema` fallback is kept for tsc-built decorators.
 */
@Injectable()
export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly explicitSchema?: z.ZodType) {}

  transform(value: unknown, metadata: ArgumentMetadata): unknown {
    const schema =
      this.explicitSchema ?? (metadata.metatype as ZodSchemaHost | undefined)?.schema;
    if (!schema) {
      return value;
    }

    const result = schema.safeParse(value);
    if (result.success) {
      return result.data;
    }

    const fields: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const key = issue.path.join('.') || '_';
      fields[key] ??= issue.message;
    }

    throw new BadRequestException({
      code: 'VALIDATION_ERROR',
      message: 'Neteisingi užklausos duomenys.',
      fields,
    });
  }
}
