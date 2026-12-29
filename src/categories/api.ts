import { getHttpClient } from '../api/client';
import type { CategoryDto, CategoryDtoStatus } from '../generated/categories/types';

const path = (id: number, action: string) => `/categories/${encodeURIComponent(id)}/${action}`;

/** Acciones del contrato que `knx:crud` no genera (no son CRUD). */
export const toggleVisibility = (id: number) =>
  getHttpClient().patch<CategoryDto>(path(id, 'toggle-visibility'));

export const changeStatus = (id: number, status: CategoryDtoStatus) =>
  getHttpClient().patch<CategoryDto>(path(id, 'status'), { status });
