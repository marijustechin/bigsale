import { Body, Controller, Get, Inject, Put, Req } from '@nestjs/common';
import { AiMemorySchema, type AiMemory } from '@bigsale/contracts';
import type { FastifyRequest } from 'fastify';
import { apiErrors } from '../common/api-error';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import type { AdminPrincipal } from '../auth/auth.types';
import { SettingsService } from './settings.service';

function requirePrincipal(request: FastifyRequest): AdminPrincipal {
  if (!request.admin) {
    throw apiErrors.unauthorized();
  }
  return request.admin;
}

@Controller('admin/settings')
export class SettingsController {
  constructor(@Inject(SettingsService) private readonly settings: SettingsService) {}

  @Get('ai-memory')
  async getAiMemory(): Promise<AiMemory> {
    return this.settings.getAiMemory();
  }

  @Put('ai-memory')
  async updateAiMemory(
    @Req() request: FastifyRequest,
    @Body(new ZodValidationPipe(AiMemorySchema)) body: AiMemory,
  ): Promise<AiMemory> {
    return this.settings.updateAiMemory(requirePrincipal(request), body.aiMemory, request.id);
  }
}
