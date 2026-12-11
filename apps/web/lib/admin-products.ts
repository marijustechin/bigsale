import {
  AdminProductCandidatesResponseSchema,
  AdminProductDetailSchema,
  AdminProductsResponseSchema,
  type AdminProductCandidate,
  type AdminProductDetail,
  type AdminProductSummary,
} from '@bigsale/contracts';
import { serverApiFetch } from './api';

export async function fetchAdminProducts(
  cookieHeader: string,
): Promise<AdminProductSummary[]> {
  const response = await serverApiFetch('/admin/products', cookieHeader);
  if (!response.ok) {
    throw new Error(`Admin products request failed with ${response.status}`);
  }
  const parsed = AdminProductsResponseSchema.safeParse(await response.json());
  if (!parsed.success) {
    throw new Error('Unexpected admin products response');
  }
  return parsed.data.items;
}

export async function fetchAdminProductCandidates(
  cookieHeader: string,
): Promise<AdminProductCandidate[]> {
  const response = await serverApiFetch('/admin/products/candidates', cookieHeader);
  if (!response.ok) {
    throw new Error(`Admin product candidates request failed with ${response.status}`);
  }
  const parsed = AdminProductCandidatesResponseSchema.safeParse(await response.json());
  if (!parsed.success) {
    throw new Error('Unexpected admin product candidates response');
  }
  return parsed.data.items;
}

export async function fetchAdminProduct(
  cookieHeader: string,
  id: string,
): Promise<AdminProductDetail | null> {
  const response = await serverApiFetch(
    `/admin/products/${encodeURIComponent(id)}`,
    cookieHeader,
  );
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Admin product request failed with ${response.status}`);
  }
  const parsed = AdminProductDetailSchema.safeParse(await response.json());
  if (!parsed.success) {
    throw new Error('Unexpected admin product response');
  }
  return parsed.data;
}
