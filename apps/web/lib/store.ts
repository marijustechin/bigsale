import {
  StoreProductDetailSchema,
  StoreProductsResponseSchema,
  type StoreProductDetail,
  type StoreProductSummary,
} from '@bigsale/contracts';
import { serverApiFetch } from './api';

export async function fetchStoreProducts(
  limit = 48,
  q?: string,
): Promise<StoreProductSummary[]> {
  const params = new URLSearchParams({ limit: String(limit) });
  if (q?.trim()) {
    params.set('q', q.trim());
  }
  const response = await serverApiFetch(`/store/products?${params.toString()}`, '');
  if (!response.ok) {
    throw new Error(`Store products request failed with ${response.status}`);
  }
  const parsed = StoreProductsResponseSchema.safeParse(await response.json());
  if (!parsed.success) {
    throw new Error('Unexpected store products response');
  }
  return parsed.data.items;
}

export async function fetchStoreProduct(id: string): Promise<StoreProductDetail | null> {
  const response = await serverApiFetch(`/store/products/${encodeURIComponent(id)}`, '');
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Store product request failed with ${response.status}`);
  }
  const parsed = StoreProductDetailSchema.safeParse(await response.json());
  if (!parsed.success) {
    throw new Error('Unexpected store product response');
  }
  return parsed.data;
}
