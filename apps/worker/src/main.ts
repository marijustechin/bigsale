import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { loadWorkerEnv } from '@bigsale/config';
import { WorkerModule } from './worker.module';

async function bootstrap(): Promise<void> {
  const env = loadWorkerEnv();
  const app = await NestFactory.createApplicationContext(WorkerModule.forRoot(env));
  app.enableShutdownHooks();
  Logger.log('Worker ready', 'Bootstrap');
}

void bootstrap().catch((error: unknown) => {
  Logger.error(
    'Worker failed to start',
    error instanceof Error ? error.stack : String(error),
    'Bootstrap',
  );
  process.exitCode = 1;
});
