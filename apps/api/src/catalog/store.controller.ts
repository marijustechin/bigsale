import { Controller, Get, Inject, Param, Query, Res } from '@nestjs/common';
import {
  StoreProductIdParamsSchema,
  StoreProductPhotoParamsSchema,
  StoreProductsQuerySchema,
  type StoreProductDetail,
  type StoreProductSummary,
  type StoreProductsQuery,
} from '@bigsale/contracts';
import type { FastifyReply } from 'fastify';
import { Public } from '../common/public.decorator';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { CatalogService } from './catalog.service';

@Public()
@Controller('store')
export class StoreController {
  constructor(@Inject(CatalogService) private readonly catalog: CatalogService) {}

  @Get('products')
  async list(
    @Query(new ZodValidationPipe(StoreProductsQuerySchema)) query: StoreProductsQuery,
    @Res({ passthrough: true }) reply: FastifyReply,
  ): Promise<{ items: StoreProductSummary[] }> {
    const items = await this.catalog.listStore(query.limit, query.q);
    reply.header('cache-control', 'public, max-age=30, stale-while-revalidate=120');
    return { items };
  }

  @Get('products/:id')
  async detail(
    @Param(new ZodValidationPipe(StoreProductIdParamsSchema)) params: { id: string },
    @Res({ passthrough: true }) reply: FastifyReply,
  ): Promise<StoreProductDetail> {
    const product = await this.catalog.getStore(params.id);
    reply.header('cache-control', 'public, max-age=30, stale-while-revalidate=120');
    return product;
  }

  @Get('products/:id/photos/:photoId/:variant')
  async photo(
    @Param(new ZodValidationPipe(StoreProductPhotoParamsSchema))
    params: { id: string; photoId: string; variant: 'main' | 'thumb' },
    @Res() reply: FastifyReply,
  ): Promise<void> {
    const file = await this.catalog.getStorePhoto(params.id, params.photoId, params.variant);
    reply.header('content-type', file.mimeType);
    reply.header('content-length', String(file.size));
    reply.header('etag', file.etag);
    reply.header('cache-control', 'public, max-age=3600');
    reply.header('x-content-type-options', 'nosniff');
    reply.send(file.stream);
  }
}
