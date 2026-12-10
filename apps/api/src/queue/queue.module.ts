import { Global, Module, type DynamicModule } from '@nestjs/common';
import { MediaQueue, QueueService } from './queue.service';

@Global()
@Module({})
export class QueueModule {
  /**
   * `override` lets tests and local tooling replace pg-boss without starting a
   * second queue client.
   */
  static forRoot(override?: MediaQueue): DynamicModule {
    return {
      module: QueueModule,
      global: true,
      providers: [
        override
          ? { provide: QueueService, useValue: override }
          : QueueService,
      ],
      exports: [QueueService],
    };
  }
}
