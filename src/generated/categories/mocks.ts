// knx:generated — no editar: se regenera con `pnpm knx:crud` (personalizar en *.overrides.tsx)
import { mockResource, sampleRecord, type MockDb } from '../_kit/testing';
import { categoriesResource } from './resource';

/** Base en memoria del BFF simulado de categories (tests y desarrollo local con MSW). */
export const categoriesDb: MockDb = { rows: [], calls: [] };

export function resetCategories(count = 3): void {
  categoriesDb.rows = Array.from({ length: count }, (_, i) =>
    sampleRecord(categoriesResource.entity, i + 1),
  );
  categoriesDb.calls = [];
}

export const categoriesHandlers = mockResource(categoriesResource, categoriesDb);
