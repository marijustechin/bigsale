import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { loadApiEnv } from '@bigsale/config';
import { createApplication } from './app.factory';

async function bootstrap(): Promise<void> {
  const env = loadApiEnv();
  const app = await createApplication(env);
  app.enableShutdownHooks();
  await app.listen({ port: env.PORT, host: '0.0.0.0' });
  Logger.log(`API listening on http://0.0.0.0:${env.PORT}`, 'Bootstrap');
}

void bootstrap().catch((error: unknown) => {
  Logger.error(
    'API failed to start',
    error instanceof Error ? error.stack : String(error),
    'Bootstrap',
  );
  process.exitCode = 1;
});
