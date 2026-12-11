import {
  LabCandidatesResponseSchema,
  LabItemDetailSchema,
  LabItemsListResponseSchema,
  type LabCandidate,
  type LabItemDetail,
  type LabItemSummary,
} from '@bigsale/contracts';
import { serverApiFetch } from './api';

export async function fetchLabItems(cookieHeader: string): Promise<LabItemSummary[]> {
  const response = await serverApiFetch('/admin/lab/items?limit=50', cookieHeader);
  if (!response.ok) {
    throw new Error(`Lab items request failed with ${response.status}`);
  }
  const parsed = LabItemsListResponseSchema.safeParse(await response.json());
  if (!parsed.success) {
    throw new Error('Unexpected lab items response');
  }
  return parsed.data.items;
}

export async function fetchLabCandidates(cookieHeader: string): Promise<LabCandidate[]> {
  const response = await serverApiFetch('/admin/lab/candidates', cookieHeader);
  if (!response.ok) {
    throw new Error(`Lab candidates request failed with ${response.status}`);
  }
  const parsed = LabCandidatesResponseSchema.safeParse(await response.json());
  if (!parsed.success) {
    throw new Error('Unexpected lab candidates response');
  }
  return parsed.data.items;
}

export async function fetchLabItem(
  cookieHeader: string,
  id: string,
): Promise<LabItemDetail | null> {
  const response = await serverApiFetch(`/admin/lab/items/${encodeURIComponent(id)}`, cookieHeader);
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Lab item request failed with ${response.status}`);
  }
  const parsed = LabItemDetailSchema.safeParse(await response.json());
  if (!parsed.success) {
    throw new Error('Unexpected lab item response');
  }
  return parsed.data;
}
