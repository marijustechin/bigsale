import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import multipart from '@fastify/multipart';
import {
  FastifyAdapter,
  type NestFastifyApplication,
} from '@nestjs/platform-fastify';
import type { ApiEnv } from '@bigsale/config';
import { AppModule, type AppModuleOptions } from './app.module';
import { AllExceptionsFilter } from './common/all-exceptions.filter';
import { ZodValidationPipe } from './common/zod-validation.pipe';
import { MAX_FILE_BYTES, MAX_PHOTO_COUNT } from './media/media.constants';

const REQUEST_ID_PATTERN = /^[A-Za-z0-9._-]{1,128}$/;

interface RequestWithHeaders {
  headers: Record<string, string | string[] | undefined>;
}

export function createFastifyAdapter(env: ApiEnv): FastifyAdapter {
  return new FastifyAdapter({
    genReqId: (request: RequestWithHeaders) => {
      const header = request.headers['x-request-id'];
      return typeof header === 'string' && REQUEST_ID_PATTERN.test(header)
        ? header
        : randomUUID();
    },
    logger: {
      level: env.LOG_LEVEL,
      redact: ['req.headers.authorization', 'req.headers.cookie'],
    },
  });
}

/** Multipart limits are enforced again inside UploadService for clear errors. */
export async function registerFastifyPlugins(app: NestFastifyApplication): Promise<void> {
  await app.register(multipart, {
    limits: {
      fileSize: MAX_FILE_BYTES,
      files: MAX_PHOTO_COUNT + 2,
      fields: 10,
      fieldSize: 8 * 1024,
      parts: 24,
    },
    throwFileSizeLimit: false,
  });
}

export function configureApplication(app: NestFastifyApplication): void {
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ZodValidationPipe());
  app.useGlobalFilters(new AllExceptionsFilter());

  const fastify = app.getHttpAdapter().getInstance();
  fastify.addHook('onSend', async (request, reply, payload) => {
    reply.header('x-request-id', request.id);
    return payload;
  });
}

export async function createApplication(
  env: ApiEnv,
  options: AppModuleOptions = {},
): Promise<NestFastifyApplication> {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule.forRoot(env, options),
    createFastifyAdapter(env),
  );
  await registerFastifyPlugins(app);
  configureApplication(app);
  return app;
}
