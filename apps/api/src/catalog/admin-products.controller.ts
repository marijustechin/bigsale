import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Patch,
  Post,
  Put,
  Req,
} from '@nestjs/common';
import {
  ProductIdParamsSchema,
  ProductStatusRequestSchema,
  ProductUpdateRequestSchema,
  PublishProductRequestSchema,
  type AdminProductCandidate,
  type AdminProductDetail,
  type AdminProductSummary,
  type ProductStatusRequest,
  type ProductUpdateInput,
  type PublishProductRequest,
} from '@bigsale/contracts';
import type { FastifyRequest } from 'fastify';
import { apiErrors } from '../common/api-error';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import type { AdminPrincipal } from '../auth/auth.types';
import { CatalogService } from './catalog.service';

function requirePrincipal(request: FastifyRequest): AdminPrincipal {
  if (!request.admin) {
    throw apiErrors.unauthorized();
  }
  return request.admin;
}

@Controller('admin/products')
export class AdminProductsController {
  constructor(@Inject(CatalogService) private readonly catalog: CatalogService) {}

  @Get()
  async list(): Promise<{ items: AdminProductSummary[] }> {
    return { items: await this.catalog.listAdmin() };
  }

  @Get('candidates')
  async candidates(@Req() request: FastifyRequest): Promise<{ items: AdminProductCandidate[] }> {
    return { items: await this.catalog.candidates(requirePrincipal(request)) };
  }

  @Get(':id')
  async detail(
    @Param(new ZodValidationPipe(ProductIdParamsSchema)) params: { id: string },
  ): Promise<AdminProductDetail> {
    return this.catalog.getAdmin(params.id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async publish(
    @Req() request: FastifyRequest,
    @Body(new ZodValidationPipe(PublishProductRequestSchema)) body: PublishProductRequest,
  ): Promise<AdminProductDetail> {
    const principal = requirePrincipal(request);
    return this.catalog.publishFromIntake(principal, body.intakeItemId, request.id);
  }

  @Put(':id')
  async update(
    @Req() request: FastifyRequest,
    @Param(new ZodValidationPipe(ProductIdParamsSchema)) params: { id: string },
    @Body(new ZodValidationPipe(ProductUpdateRequestSchema)) body: ProductUpdateInput,
  ): Promise<AdminProductDetail> {
    const principal = requirePrincipal(request);
    return this.catalog.updateAdmin(principal, params.id, body, request.id);
  }

  @Patch(':id/status')
  async setStatus(
    @Req() request: FastifyRequest,
    @Param(new ZodValidationPipe(ProductIdParamsSchema)) params: { id: string },
    @Body(new ZodValidationPipe(ProductStatusRequestSchema)) body: ProductStatusRequest,
  ): Promise<AdminProductDetail> {
    const principal = requirePrincipal(request);
    return this.catalog.setStatus(principal, params.id, body.status, request.id);
  }
}
