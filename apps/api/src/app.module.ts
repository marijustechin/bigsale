import { Module, type DynamicModule } from '@nestjs/common';
import type { ApiEnv } from '@bigsale/config';
import { ApiConfigModule } from './config/api-config.module';
import { DatabaseModule } from './database/database.module';
import { AuditModule } from './audit/audit.module';
import { QueueModule } from './queue/queue.module';
import type { AppQueue } from './queue/queue.service';
import { AuthModule } from './auth/auth.module';
import { CatalogModule } from './catalog/catalog.module';
import { ExperimentsModule } from './experiments/experiments.module';
import { IntakeModule } from './intake/intake.module';
import { HealthModule } from './modules/health/health.module';
import { SettingsModule } from './settings/settings.module';

export interface AppModuleOptions {
  queueOverride?: AppQueue;
}

@Module({})
export class AppModule {
  static forRoot(env: ApiEnv, options: AppModuleOptions = {}): DynamicModule {
    return {
      module: AppModule,
      imports: [
        ApiConfigModule.forRoot(env),
        DatabaseModule,
        AuditModule,
        QueueModule.forRoot(options.queueOverride),
        AuthModule,
        IntakeModule,
        ExperimentsModule,
        CatalogModule,
        SettingsModule,
        HealthModule,
      ],
    };
  }
}
