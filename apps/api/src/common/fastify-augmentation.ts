import type { AdminPrincipal } from '../auth/auth.types';

declare module 'fastify' {
  interface FastifyRequest {
    admin?: AdminPrincipal;
  }
}

export {};
