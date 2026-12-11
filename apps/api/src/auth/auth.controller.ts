import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import {
  ChangePasswordRequestSchema,
  LoginRequestSchema,
  type AdminSessionResponse,
  type ChangePasswordRequest,
  type ChangePasswordResponse,
  type LoginRequest,
} from '@bigsale/contracts';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { apiErrors } from '../common/api-error';
import { Public } from '../common/public.decorator';
import { getClientIp, getUserAgent } from '../common/request.util';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { AuthService } from './auth.service';
import { serializeClearedSessionCookie, serializeSessionCookie } from './session-cookie';

@Controller('auth')
export class AuthController {
  constructor(@Inject(AuthService) private readonly auth: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body(new ZodValidationPipe(LoginRequestSchema)) body: LoginRequest,
    @Req() request: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply,
  ): Promise<AdminSessionResponse> {
    const result = await this.auth.login({
      email: body.email,
      password: body.password,
      ip: getClientIp(request),
      userAgent: getUserAgent(request),
      requestId: request.id,
    });

    reply.header(
      'set-cookie',
      serializeSessionCookie(this.auth.getConfig(), result.cookieValue),
    );
    reply.header('cache-control', 'no-store');
    return { email: result.email };
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(
    @Req() request: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply,
  ): Promise<void> {
    const principal = request.admin;
    if (!principal) {
      throw apiErrors.unauthorized();
    }
    await this.auth.logout(principal, request.id);
    reply.header('set-cookie', serializeClearedSessionCookie(this.auth.getConfig()));
    reply.header('cache-control', 'no-store');
  }

  @Get('me')
  me(@Req() request: FastifyRequest): AdminSessionResponse {
    const principal = request.admin;
    if (!principal) {
      throw apiErrors.unauthorized();
    }
    return { email: principal.email };
  }

  @Post('password')
  @HttpCode(HttpStatus.OK)
  async changePassword(
    @Body(new ZodValidationPipe(ChangePasswordRequestSchema)) body: ChangePasswordRequest,
    @Req() request: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply,
  ): Promise<ChangePasswordResponse> {
    const principal = request.admin;
    if (!principal) {
      throw apiErrors.unauthorized();
    }
    const result = await this.auth.changePassword(
      principal,
      body.currentPassword,
      body.newPassword,
      request.id,
    );
    reply.header('cache-control', 'no-store');
    return result;
  }
}
