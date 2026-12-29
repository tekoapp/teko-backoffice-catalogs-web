import { defineModule, type KonnectereModule, type NavItem } from '@konnectere/contracts';
import { Navigate, type RouteObject } from 'react-router';
import { setHttpClient } from './api/client';
import { applyCategoryDefaults } from './categories/defaults';
import { crudContext } from './categories/http';
import { ListGate } from './categories/list-gate';
import {
  GENERATED_PERMISSIONS,
  generatedNavigation,
  generatedRoutes,
  initGenerated,
} from './generated';
import { catalogsMessages } from './i18n/messages';
import { PAGE_PERMISSION } from './permissions';

export const BASE_PATH = '/catalogs';
const DEFAULT_LOCALE = 'es';

applyCategoryDefaults();

/** Rutas generadas; el listado suma el aviso de acceso denegado. */
const categoryRoutes: RouteObject[] = generatedRoutes.map((route) =>
  route.path === 'categories' ? { ...route, element: <ListGate>{route.element}</ListGate> } : route,
);

/** Navegación del módulo: la entrada del grupo, con las pantallas generadas por `knx:crud` como hijas. */
function buildNavigation(locale: string): NavItem[] {
  const { es, ...others } = catalogsMessages.messages;
  return [
    {
      id: 'catalogs',
      label: (others[locale] ?? es)?.['nav.group'] ?? 'Catálogos',
      path: BASE_PATH,
      icon: 'briefcase',
      order: 300,
      permission: PAGE_PERMISSION,
      children: generatedNavigation(locale),
    },
  ];
}

/** Manifest del MFE `catalogs` (basePath `/catalogs`, BFF `/api/catalogs/v1`). */
export const catalogsModule: KonnectereModule = defineModule({
  id: 'catalogs',
  displayName: 'Catálogos',
  version: __MODULE_VERSION__,
  basePath: BASE_PATH,
  permissions: [...new Set([PAGE_PERMISSION, ...GENERATED_PERMISSIONS])],
  navigation: buildNavigation(DEFAULT_LOCALE),
  routes: {
    private: [{ index: true, element: <Navigate to="categories" replace /> }, ...categoryRoutes],
  },
  init(ctx) {
    setHttpClient(ctx.http);
    initGenerated(crudContext(ctx));
    // El manifest se crea al importar (sin locale): al iniciar se re-etiqueta la navegación.
    catalogsModule.navigation.splice(
      0,
      catalogsModule.navigation.length,
      ...buildNavigation(ctx.i18n?.locale ?? DEFAULT_LOCALE),
    );
  },
});

export default catalogsModule;
