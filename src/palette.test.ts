/**
 * Suite: aporte del módulo al buscador global
 * Tipo: unitaria   Prioridad: P2
 * Precondiciones: ninguna.
 */
import { describe, expect, it } from 'vitest';
import { catalogsModule } from './module';

describe('aporte al buscador global', () => {
  it('cada sinónimo apunta a una entrada del menú', () => {
    const flatten = (items: typeof catalogsModule.navigation): string[] =>
      items.flatMap((item) => [item.id, ...flatten(item.children ?? [])]);
    const ids = flatten(catalogsModule.navigation);

    expect(ids).toEqual(expect.arrayContaining(Object.keys(catalogsModule.palette.keywords ?? {})));
  });

  it('ofrece crear categoría solo con su permiso y hacia una ruta que existe', () => {
    const [action] = catalogsModule.palette.actions ?? [];

    expect(action).toMatchObject({ permission: 'teko:categories.create' });
    expect(catalogsModule.routes.private.map((route) => `/catalogs/${route.path}`)).toContain(
      action?.path,
    );
  });
});
