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
 * Validates arguments whose DTO class exposes a static Zod schema:
 *
 *   class CreateItemDto {
 *     static readonly schema = z.object({ ... });
 *   }
 *
 * The pipe is registered globally; handlers without a schema are untouched.
 */
@Injectable()
export class ZodValidationPipe implements PipeTransform {
  transform(value: unknown, metadata: ArgumentMetadata): unknown {
    const schema = (metadata.metatype as ZodSchemaHost | undefined)?.schema;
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
