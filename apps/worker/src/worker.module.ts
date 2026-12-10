import { Module, type DynamicModule } from '@nestjs/common';
import type { WorkerEnv } from '@bigsale/config';
import { WORKER_CONFIG } from './config';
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
        QueueService,
      ],
    };
  }
}
