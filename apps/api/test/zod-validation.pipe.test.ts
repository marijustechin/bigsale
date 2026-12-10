import { BadRequestException, type ArgumentMetadata } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { ZodValidationPipe } from '../src/common/zod-validation.pipe';

class DemoDto {
  static readonly schema = z.object({
    name: z.string().min(1),
  });
}

const metadata: ArgumentMetadata = {
  type: 'body',
  metatype: DemoDto,
};

describe('ZodValidationPipe', () => {
  const pipe = new ZodValidationPipe();

  it('validuoja pagal aiškiai perduotą schemą (be decorator metadata)', () => {
    const explicit = new ZodValidationPipe(z.object({ limit: z.coerce.number().int() }));
    expect(explicit.transform({ limit: '20' }, { type: 'query' })).toEqual({ limit: 20 });
  });

  it('praleidžia reikšmę, kai DTO neturi schemos', () => {
    const value = { name: 'prekė' };

    expect(pipe.transform(value, { type: 'body', metatype: Object })).toBe(value);
  });

  it('grąžina validuotą reikšmę', () => {
    expect(pipe.transform({ name: 'prekė' }, metadata)).toEqual({ name: 'prekė' });
  });

  it('meta struktūruotą VALIDATION_ERROR', () => {
    let thrown: unknown;
    try {
      pipe.transform({ name: '' }, metadata);
    } catch (error: unknown) {
      thrown = error;
    }

    expect(thrown).toBeInstanceOf(BadRequestException);
    const response = (thrown as BadRequestException).getResponse();
    expect(response).toMatchObject({
      code: 'VALIDATION_ERROR',
      fields: { name: expect.any(String) },
    });
  });
});
