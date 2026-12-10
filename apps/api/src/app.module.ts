import { Module, type DynamicModule } from '@nestjs/common';
import type { ApiEnv } from '@bigsale/config';
import { ApiConfigModule } from './config/api-config.module';
import { HealthModule } from './modules/health/health.module';

@Module({})
export class AppModule {
  static forRoot(env: ApiEnv): DynamicModule {
    return {
      module: AppModule,
      imports: [ApiConfigModule.forRoot(env), HealthModule],
    };
  }
}
