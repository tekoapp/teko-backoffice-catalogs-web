import type { CategoryDto } from '../generated/categories/types';

/** Categoría con la forma del contrato de `openapi/catalogs.openapi.json` (datos ficticios). */
export function category(id: number, overrides: Partial<CategoryDto> = {}): CategoryDto {
  return {
    id,
    referenceId: `00000000-0000-4000-8000-${String(id).padStart(12, '0')}`,
    name: `Categoría ${id}`,
    slug: `categoria-${id}`,
    description: null,
    icon: 'wrench',
    color: null,
    sortOrder: id,
    status: 'ACTIVE',
    isVisible: true,
    requiresVerification: false,
    maxBudgetOptionsPerRequest: 3,
    parentCategoryId: null,
    lastChangedAt: null,
    ...overrides,
  };
}
