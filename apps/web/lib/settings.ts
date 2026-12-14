import { AiMemorySchema, type AiMemory } from '@bigsale/contracts';
import { serverApiFetch } from './api';

export async function fetchAiMemory(cookieHeader: string): Promise<AiMemory> {
  const response = await serverApiFetch('/admin/settings/ai-memory', cookieHeader);
  if (!response.ok) {
    throw new Error('AI_MEMORY_FETCH_FAILED');
  }
  return AiMemorySchema.parse(await response.json());
}
