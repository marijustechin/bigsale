import {
  AdminSessionResponseSchema,
  sanitizeAdminReturnUrl,
  type AdminSessionResponse,
} from '@bigsale/contracts';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { serverApiFetch } from './api';

export interface AdminSession {
  email: string;
  cookieHeader: string;
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();
  if (!cookieHeader) {
    return null;
  }

  try {
    const response = await serverApiFetch('/auth/me', cookieHeader);
    if (!response.ok) {
      return null;
    }
    const parsed = AdminSessionResponseSchema.safeParse(
      (await response.json()) as AdminSessionResponse,
    );
    if (!parsed.success) {
      return null;
    }
    return { email: parsed.data.email, cookieHeader };
  } catch {
    return null;
  }
}

export async function requireAdminSession(returnUrl: string): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    redirect(`/admin/login?returnUrl=${encodeURIComponent(sanitizeAdminReturnUrl(returnUrl))}`);
  }
  return session;
}
