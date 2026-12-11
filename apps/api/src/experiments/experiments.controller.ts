import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Post,
  Put,
  Query,
  Req,
} from '@nestjs/common';
import {
  CreateLabItemRequestSchema,
  EvaluationInputSchema,
  GroundTruthInputSchema,
  LabItemIdParamsSchema,
  LabItemsQuerySchema,
  LabRunIdParamsSchema,
  LabRunReviewRequestSchema,
  StartRunsRequestSchema,
  type CreateLabItemInput,
  type Evaluation,
  type EvaluationInput,
  type ExperimentItemStatus,
  type GroundTruth,
  type GroundTruthInput,
  type LabCandidatesResponse,
  type LabItemDetail,
  type LabItemsListResponse,
  type LabRun,
  type LabRunReviewRequest,
  type LabRunsResponse,
  type StartRunsRequest,
} from '@bigsale/contracts';
import type { FastifyRequest } from 'fastify';
import { apiErrors } from '../common/api-error';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import type { AdminPrincipal } from '../auth/auth.types';
import { ExperimentsService } from './experiments.service';

function requirePrincipal(request: FastifyRequest): AdminPrincipal {
  if (!request.admin) {
    throw apiErrors.unauthorized();
  }
  return request.admin;
}

@Controller('admin/lab')
export class ExperimentsController {
  constructor(@Inject(ExperimentsService) private readonly experiments: ExperimentsService) {}

  @Get('items')
  async list(
    @Req() request: FastifyRequest,
    @Query(new ZodValidationPipe(LabItemsQuerySchema))
    query: { status?: ExperimentItemStatus; limit: number },
  ): Promise<LabItemsListResponse> {
    return this.experiments.list(requirePrincipal(request), query);
  }

  @Get('candidates')
  async candidates(@Req() request: FastifyRequest): Promise<LabCandidatesResponse> {
    return this.experiments.candidates(requirePrincipal(request));
  }

  @Post('items')
  async create(
    @Req() request: FastifyRequest,
    @Body(new ZodValidationPipe(CreateLabItemRequestSchema)) body: CreateLabItemInput,
  ): Promise<LabItemDetail> {
    const principal = requirePrincipal(request);
    return this.experiments.create(principal, body, request.id);
  }

  @Get('items/:id')
  async get(
    @Req() request: FastifyRequest,
    @Param(new ZodValidationPipe(LabItemIdParamsSchema)) params: { id: string },
  ): Promise<LabItemDetail> {
    return this.experiments.get(requirePrincipal(request), params.id);
  }

  @Put('items/:id/ground-truth')
  async upsertGroundTruth(
    @Req() request: FastifyRequest,
    @Param(new ZodValidationPipe(LabItemIdParamsSchema)) params: { id: string },
    @Body(new ZodValidationPipe(GroundTruthInputSchema)) body: GroundTruthInput,
  ): Promise<GroundTruth> {
    return this.experiments.upsertGroundTruth(requirePrincipal(request), params.id, body);
  }

  @Post('items/:id/ground-truth/lock')
  @HttpCode(HttpStatus.OK)
  async lockGroundTruth(
    @Req() request: FastifyRequest,
    @Param(new ZodValidationPipe(LabItemIdParamsSchema)) params: { id: string },
  ): Promise<GroundTruth> {
    const principal = requirePrincipal(request);
    return this.experiments.lockGroundTruth(principal, params.id, request.id);
  }

  @Post('items/:id/runs')
  @HttpCode(HttpStatus.ACCEPTED)
  async startRuns(
    @Req() request: FastifyRequest,
    @Param(new ZodValidationPipe(LabItemIdParamsSchema)) params: { id: string },
    @Body(new ZodValidationPipe(StartRunsRequestSchema)) body: StartRunsRequest,
  ): Promise<LabRunsResponse> {
    const principal = requirePrincipal(request);
    return this.experiments.startRuns(principal, params.id, body.modes, request.id);
  }

  @Put('runs/:id/review')
  async reviewRun(
    @Req() request: FastifyRequest,
    @Param(new ZodValidationPipe(LabRunIdParamsSchema)) params: { id: string },
    @Body(new ZodValidationPipe(LabRunReviewRequestSchema)) body: LabRunReviewRequest,
  ): Promise<LabRun> {
    const principal = requirePrincipal(request);
    return this.experiments.reviewRun(principal, params.id, body, request.id);
  }

  @Put('runs/:id/evaluation')
  async saveEvaluation(
    @Req() request: FastifyRequest,
    @Param(new ZodValidationPipe(LabRunIdParamsSchema)) params: { id: string },
    @Body(new ZodValidationPipe(EvaluationInputSchema)) body: EvaluationInput,
  ): Promise<Evaluation> {
    const principal = requirePrincipal(request);
    return this.experiments.saveEvaluation(principal, params.id, body, request.id);
  }
}
