import { Module, type DynamicModule } from '@nestjs/common';
import type { WorkerEnv } from '@bigsale/config';
import { WORKER_CONFIG } from './config';
import { CatalogPublisherService } from './catalog/catalog-publisher.service';
import { AutoIntakeService } from './experiment/auto-intake.service';
import { AI_ADAPTER } from './experiment/ai-adapter';
import { ExperimentProcessorService } from './experiment/experiment-processor.service';
import { MockAiAdapter } from './experiment/mock-adapter';
import { OpenAiAiAdapter } from './experiment/openai-adapter';
import { MediaProcessorService } from './media/media-processor.service';
import { PrismaService } from './prisma.service';
import { QueueService } from './queue.service';

@Module({})
export class WorkerModule {
  static forRoot(env: WorkerEnv): DynamicModule {
    return {
      module: WorkerModule,
      providers: [
        { provide: WORKER_CONFIG, useValue: env },
        PrismaService,
        MediaProcessorService,
        // One switch, no per-run choice: `AI_ENABLED=false` keeps every run on
        // the deterministic mock adapter and can never reach the network.
        {
          provide: AI_ADAPTER,
          useFactory: (prisma: PrismaService, config: WorkerEnv) =>
            config.AI_ENABLED
              ? new OpenAiAiAdapter(prisma, config)
              : new MockAiAdapter(),
          inject: [PrismaService, WORKER_CONFIG],
        },
        ExperimentProcessorService,
        CatalogPublisherService,
        AutoIntakeService,
        QueueService,
      ],
    };
  }
}
