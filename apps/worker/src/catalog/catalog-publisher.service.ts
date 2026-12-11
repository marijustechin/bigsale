import { Inject, Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@bigsale/db';
import { AiRunOutputSchema, buildProductFromRun } from '@bigsale/contracts';
import { PrismaService } from '../prisma.service';

/**
 * Turns a successful real AI run into exactly one catalog product. Mock runs
 * are ignored. An existing product is never overwritten: admin edits win over a
 * later re-processing of the same item.
 */
@Injectable()
export class CatalogPublisherService {
  private readonly logger = new Logger(CatalogPublisherService.name);

  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async publishFromRun(runId: string, requestId: string): Promise<void> {
    const run = await this.prisma.experimentRun.findUnique({
      where: { id: runId },
      select: {
        id: true,
        status: true,
        provider: true,
        modelId: true,
        promptVersion: true,
        durationMs: true,
        costMicroUsd: true,
        output: true,
        item: {
          select: {
            intakeItemId: true,
            intakeItem: {
              select: {
                condition: true,
                product: { select: { id: true } },
                photos: {
                  where: { status: 'ready' },
                  select: { id: true },
                },
              },
            },
          },
        },
      },
    });
    if (!run) {
      this.logger.warn(`catalog publisher: run not found runId=${runId}`);
      return;
    }
    if (run.status !== 'succeeded' || run.output === null) {
      return;
    }
    if (run.item.intakeItem.product) {
      this.logger.log(
        `catalog publisher: product already exists runId=${runId} productId=${run.item.intakeItem.product.id}`,
      );
      return;
    }

    const parsed = AiRunOutputSchema.safeParse(run.output);
    if (!parsed.success) {
      this.logger.warn(`catalog publisher: invalid output runId=${runId}`);
      return;
    }
    if (parsed.data.isMock) {
      return;
    }

    const intake = run.item.intakeItem;
    const built = buildProductFromRun({
      output: parsed.data,
      intakeCondition: intake.condition,
      photoCount: intake.photos.length,
      run: {
        runId: run.id,
        provider: run.provider,
        modelId: run.modelId,
        promptVersion: run.promptVersion,
        durationMs: run.durationMs,
        costMicroUsd: run.costMicroUsd,
      },
    });

    try {
      const created = await this.prisma.product.create({
        data: {
          intakeItemId: run.item.intakeItemId,
          runId: run.id,
          status: built.status,
          title: built.title,
          description: built.description,
          category: built.category,
          condition: built.condition,
          conditionNote: built.conditionNote,
          priceCents: built.priceCents,
          attributes: built.attributes as unknown as Prisma.InputJsonValue,
          internalNotes: built.internalNotes as unknown as Prisma.InputJsonValue,
          publicationIssues: built.publicationIssues as unknown as Prisma.InputJsonValue,
          publishedAt: built.publishedAt ? new Date(built.publishedAt) : null,
        },
        select: { id: true },
      });

      await this.audit(
        created.id,
        built.status === 'published'
          ? 'catalog.product_auto_published'
          : 'catalog.product_auto_drafted',
        requestId,
        {
          runId: run.id,
          intakeItemId: run.item.intakeItemId,
          issues: built.publicationIssues,
          priceCents: built.priceCents,
        },
      );

      this.logger.log(
        `catalog publisher: product ${built.status} productId=${created.id} runId=${run.id} issues=${built.publicationIssues.length} requestId=${requestId}`,
      );
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        (error as { code?: unknown }).code === 'P2002'
      ) {
        this.logger.log(`catalog publisher: product already created runId=${runId}`);
        return;
      }
      await this.audit(undefined, 'catalog.product_auto_failed', requestId, {
        runId: run.id,
        error: error instanceof Error ? error.message : 'unknown error',
      });
      this.logger.error(
        `catalog publisher failed runId=${runId}: ${
          error instanceof Error ? error.message : 'unknown error'
        }`,
      );
    }
  }

  private async audit(
    productId: string | undefined,
    action: string,
    requestId: string,
    metadata: Record<string, unknown>,
  ): Promise<void> {
    try {
      await this.prisma.auditLog.create({
        data: {
          action,
          entityType: 'product',
          entityId: productId ?? null,
          requestId,
          metadata: metadata as Prisma.InputJsonValue,
        },
      });
    } catch (error: unknown) {
      this.logger.warn(
        `catalog publisher audit failed action=${action}: ${
          error instanceof Error ? error.message : 'unknown error'
        }`,
      );
    }
  }
}
