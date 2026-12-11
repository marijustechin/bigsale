import { Global, Module, type DynamicModule } from '@nestjs/common';
import { QueueService, type AppQueue } from './queue.service';

@Global()
@Module({})
export class QueueModule {
  /**
   * `override` lets tests and local tooling replace pg-boss without starting a
   * second queue client.
   */
  static forRoot(override?: AppQueue): DynamicModule {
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
