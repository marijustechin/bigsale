import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'bigsale:is-public';

/** Marks a controller or handler as reachable without an admin session. */
export const Public = (): MethodDecorator & ClassDecorator => SetMetadata(IS_PUBLIC_KEY, true);
