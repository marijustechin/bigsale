import { Controller, Get, Inject } from '@nestjs/common';
import type { HealthLiveResponse, HealthResponse } from '@bigsale/contracts';
import { HealthService } from './health.service';

@Controller('health')
export class HealthController {
  constructor(@Inject(HealthService) private readonly health: HealthService) {}

  @Get()
  async check(): Promise<HealthResponse> {
    return this.health.check();
  }

  @Get('live')
  live(): HealthLiveResponse {
    return this.health.live();
  }
}
