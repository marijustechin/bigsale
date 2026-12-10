import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { ErrorResponse } from '@bigsale/contracts';
import { ApiHttpError } from './api-error';

interface ErrorPayload {
  code?: unknown;
  message?: unknown;
  error?: unknown;
  fields?: unknown;
}

function isErrorPayload(value: unknown): value is ErrorPayload {
  return typeof value === 'object' && value !== null;
}

function readFields(value: unknown): Record<string, string> | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return undefined;
  }
  const fields: Record<string, string> = {};
  for (const [key, fieldValue] of Object.entries(value)) {
    if (typeof fieldValue === 'string') {
      fields[key] = fieldValue;
    }
  }
  return Object.keys(fields).length > 0 ? fields : undefined;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<FastifyRequest>();
    const reply = ctx.getResponse<FastifyReply>();
    const requestId = typeof request.id === 'string' ? request.id : 'unknown';

    let status: number = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = 'INTERNAL_ERROR';
    let message = 'Įvyko netikėta klaida.';
    let fields: Record<string, string> | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const response = exception.getResponse();

      if (typeof response === 'string') {
        message = response;
      } else if (isErrorPayload(response)) {
        if (typeof response.message === 'string') {
          message = response.message;
        } else if (Array.isArray(response.message)) {
          message = response.message.filter((item) => typeof item === 'string').join(' ');
        } else if (typeof response.error === 'string') {
          message = response.error;
        }
        if (typeof response.code === 'string') {
          code = response.code;
        }
        fields = readFields(response.fields);
      }

      if (code === 'INTERNAL_ERROR') {
        code = status === HttpStatus.NOT_FOUND ? 'NOT_FOUND' : `HTTP_${status}`;
      }

      if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
        this.logger.error(
          `HTTP ${status} requestId=${requestId} ${message}`,
          exception instanceof Error ? exception.stack : undefined,
        );
      }
    } else {
      this.logger.error(
        `Unhandled exception requestId=${requestId}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    const body: ErrorResponse = {
      error: {
        code,
        message,
        requestId,
        ...(fields ? { fields } : {}),
      },
    };

    if (exception instanceof ApiHttpError && exception.retryAfterSeconds !== undefined) {
      void reply.header('retry-after', String(exception.retryAfterSeconds));
    }
    void reply.header('cache-control', 'no-store');
    void reply.status(status).type('application/json; charset=utf-8').send(body);
  }
}
