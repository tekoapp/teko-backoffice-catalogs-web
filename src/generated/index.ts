// knx:generated — no editar: se regenera con `pnpm knx:crud` (personalizar en *.overrides.tsx)
import type { ModuleContext, NavItem, Permission } from '@konnectere/contracts';
import type { RouteObject } from 'react-router';
import { setCrudHttp } from './_kit/http';
import { crudText, setCrudLocale } from './_kit/i18n';
import { categoriesRoutes } from './categories/routes';

/** Rutas privadas (relativas al basePath) de las pantallas generadas: sumarlas a `routes.private` del manifest. */
export const generatedRoutes: RouteObject[] = [...categoriesRoutes];

/** Permisos que usan las pantallas generadas (para `permissions` del manifest). */
export const GENERATED_PERMISSIONS: readonly Permission[] = [
  'teko:categories.read',
  'teko:categories.create',
  'teko:categories.update',
  'teko:categories.delete',
];

/** Entradas de navegación (una por recurso con listado), en el idioma actual. */
export function generatedNavigation(locale?: string): NavItem[] {
  return [
    {
      id: 'teko-categories',
      key: 'nav.categories',
      path: '/catalogs/categories',
      permission: 'teko:categories.read',
      order: 1,
    },
  ].map(({ key, ...item }) => ({
    ...item,
    permission: item.permission as Permission,
    label: crudText(key, locale),
  }));
}

/** Llamar desde `init(ctx)` del manifest: cliente HTTP e idioma del shell. */
export function initGenerated(ctx: ModuleContext): void {
  setCrudHttp(ctx.http);
  setCrudLocale(ctx.i18n?.locale);
}

export { crudMessages, CRUD_MODULE } from './messages';
export { categoriesClient, categoriesResource } from './categories/resource';
export type * from './categories/types';
