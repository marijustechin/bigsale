import {
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Post,
  Query,
  Req,
  Res,
} from '@nestjs/common';
import {
  IdempotencyKeySchema,
  ItemIdParamsSchema,
  ItemPhotoParamsSchema,
  ItemsQuerySchema,
  type CreateItemResponse,
  type ItemDetail,
  type ItemsListResponse,
  type PhotoVariant,
  type ReprocessItemResponse,
  type RetryItemResponse,
} from '@bigsale/contracts';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { apiErrors } from '../common/api-error';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import type { AdminPrincipal } from '../auth/auth.types';
import { IntakeService } from './intake.service';

function requirePrincipal(request: FastifyRequest): AdminPrincipal {
  if (!request.admin) {
    throw apiErrors.unauthorized();
  }
  return request.admin;
}

@Controller('admin/items')
export class IntakeController {
  constructor(@Inject(IntakeService) private readonly intake: IntakeService) {}

  @Post()
  async create(
    @Req() request: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply,
    @Headers('idempotency-key') idempotencyKey: string | undefined,
  ): Promise<CreateItemResponse> {
    const principal = requirePrincipal(request);
    if (!idempotencyKey) {
      throw apiErrors.idempotencyKeyRequired();
    }
    const parsedKey = IdempotencyKeySchema.safeParse(idempotencyKey.trim());
    if (!parsedKey.success) {
      throw apiErrors.validation({
        idempotencyKey: 'Idempotency-Key turi būti UUID v4.',
      });
    }

    const created = await this.intake.create(
      principal,
      parsedKey.data,
      request.id,
      request,
    );
    reply.code(created.deduplicated ? HttpStatus.OK : HttpStatus.CREATED);
    reply.header('cache-control', 'no-store');
    return created;
  }

  @Get()
  async list(
    @Req() request: FastifyRequest,
    @Query(new ZodValidationPipe(ItemsQuerySchema)) query: { limit: number },
  ): Promise<ItemsListResponse> {
    return this.intake.list(requirePrincipal(request), query.limit);
  }

  @Get(':id')
  async get(
    @Req() request: FastifyRequest,
    @Param(new ZodValidationPipe(ItemIdParamsSchema)) params: { id: string },
  ): Promise<ItemDetail> {
    return this.intake.get(requirePrincipal(request), params.id);
  }

  @Post(':id/retry')
  @HttpCode(HttpStatus.ACCEPTED)
  async retry(
    @Req() request: FastifyRequest,
    @Param(new ZodValidationPipe(ItemIdParamsSchema)) params: { id: string },
  ): Promise<RetryItemResponse> {
    return this.intake.retry(requirePrincipal(request), params.id, request.id);
  }

  @Post(':id/reprocess')
  @HttpCode(HttpStatus.ACCEPTED)
  async reprocess(
    @Req() request: FastifyRequest,
    @Param(new ZodValidationPipe(ItemIdParamsSchema)) params: { id: string },
  ): Promise<ReprocessItemResponse> {
    return this.intake.reprocess(requirePrincipal(request), params.id, request.id);
  }

  @Get(':id/photos/:photoId/:variant')
  async photo(
    @Req() request: FastifyRequest,
    @Param(new ZodValidationPipe(ItemPhotoParamsSchema))
    params: { id: string; photoId: string; variant: PhotoVariant },
    @Res() reply: FastifyReply,
  ): Promise<void> {
    const principal = requirePrincipal(request);
    const file = await this.intake.getPhotoFile(
      principal,
      params.id,
      params.photoId,
      params.variant,
    );

    reply.header('content-type', file.mimeType);
    reply.header('content-length', String(file.size));
    reply.header('etag', file.etag);
    reply.header('cache-control', 'private, max-age=300');
    reply.header('x-content-type-options', 'nosniff');
    reply.send(file.stream);
  }
}
