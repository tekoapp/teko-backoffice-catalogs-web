// knx:generated — no editar: se regenera con `pnpm knx:crud` (personalizar en *.overrides.tsx)
export type CategoryDtoStatus = 'ACTIVE' | 'INACTIVE' | 'PENDING';

/** Category (respuesta del upstream). */
export interface CategoryDto {
  id: number;
  referenceId: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  color: string | null;
  sortOrder: number;
  status: CategoryDtoStatus;
  isVisible: boolean;
  requiresVerification: boolean;
  maxBudgetOptionsPerRequest: number;
  parentCategoryId: number | null;
  lastChangedAt: string | null;
}

/** Cuerpo del alta. */
export interface CategoryDtoCreate {
  name: string;
  slug?: string;
  description?: string;
  icon?: string;
  color?: string;
  sortOrder?: number;
  status?: CategoryDtoStatus;
  isVisible?: boolean;
  requiresVerification?: boolean;
  maxBudgetOptionsPerRequest?: number;
  parentCategoryId?: number;
}

/** Cuerpo de la edición. */
export interface CategoryDtoUpdate {
  name?: string;
  slug?: string;
  description?: string;
  icon?: string;
  color?: string;
  sortOrder?: number;
  status?: CategoryDtoStatus;
  isVisible?: boolean;
  requiresVerification?: boolean;
  maxBudgetOptionsPerRequest?: number;
  parentCategoryId?: number;
}
