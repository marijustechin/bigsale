import { Global, Module, type DynamicModule } from '@nestjs/common';
import type { ApiEnv } from '@bigsale/config';

export const API_CONFIG = Symbol('API_CONFIG');

@Global()
@Module({})
export class ApiConfigModule {
  static forRoot(env: ApiEnv): DynamicModule {
    return {
      module: ApiConfigModule,
      global: true,
      providers: [{ provide: API_CONFIG, useValue: env }],
      exports: [API_CONFIG],
    };
  }
}
