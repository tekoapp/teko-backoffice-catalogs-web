// knx:generated — no editar: se regenera con `pnpm knx:crud` (personalizar en *.overrides.tsx)
import { lazy } from 'react';
import type { RouteObject } from 'react-router';
import { resourceRoutes } from '../_kit/routes';
import { categoriesResource } from './resource';

/** Rutas de categories (relativas al basePath del módulo), con carga diferida. */
export const categoriesRoutes: RouteObject[] = resourceRoutes(categoriesResource, {
  list: lazy(() => import('./list-page')),
  detail: lazy(() => import('./detail-page')),
  form: lazy(() => import('./form-page')),
  edit: lazy(() => import('./edit-page')),
});
