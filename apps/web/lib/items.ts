import {
  ItemDetailSchema,
  ItemsListResponseSchema,
  type ItemDetail,
  type ItemSummary,
} from '@bigsale/contracts';
import { serverApiFetch } from './api';

export async function fetchItems(cookieHeader: string): Promise<ItemSummary[]> {
  const response = await serverApiFetch('/admin/items?limit=20', cookieHeader);
  if (!response.ok) {
    throw new Error(`Items request failed with ${response.status}`);
  }
  const parsed = ItemsListResponseSchema.safeParse(await response.json());
  if (!parsed.success) {
    throw new Error('Unexpected items response');
  }
  return parsed.data.items;
}

export async function fetchItem(
  cookieHeader: string,
  id: string,
): Promise<ItemDetail | null> {
  const response = await serverApiFetch(`/admin/items/${encodeURIComponent(id)}`, cookieHeader);
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Item request failed with ${response.status}`);
  }
  const parsed = ItemDetailSchema.safeParse(await response.json());
  if (!parsed.success) {
    throw new Error('Unexpected item response');
  }
  return parsed.data;
}
