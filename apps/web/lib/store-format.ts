import type { ItemCondition } from '@bigsale/contracts';

export function categoryName(category: string): string {
  return category.split('>')[0]?.trim() || category;
}

export function categoryPath(category: string): string[] {
  return category
    .split('>')
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

export function storePhotoUrl(
  productId: string,
  photoId: string,
  variant: 'main' | 'thumb',
): string {
  return `/api/store/products/${encodeURIComponent(productId)}/photos/${encodeURIComponent(
    photoId,
  )}/${variant}`;
}

export function conditionClass(condition: ItemCondition | null): string {
  switch (condition) {
    case 'new':
    case 'like_new':
      return 'condition-new';
    case 'very_good':
    case 'good':
      return 'condition-good';
    case 'acceptable':
      return 'condition-fair';
    case 'with_defects':
    case 'for_parts':
      return 'condition-defect';
    default:
      return 'condition-good';
  }
}
