import { defineModule, type KonnectereModule, type NavItem } from '@konnectere/contracts';
import { setHttpClient } from './api/client';
import {
  GENERATED_PERMISSIONS,
  generatedNavigation,
  generatedRoutes,
  initGenerated,
} from './generated';
import { catalogsMessages } from './i18n/messages';
import { PlaceholderPage } from './pages/PlaceholderPage';
import { PAGE_PERMISSION } from './permissions';

export const BASE_PATH = '/catalogs';
const DEFAULT_LOCALE = 'es';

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
  permissions: [PAGE_PERMISSION, ...GENERATED_PERMISSIONS],
  navigation: buildNavigation(DEFAULT_LOCALE),
  routes: { private: [{ index: true, element: <PlaceholderPage /> }, ...generatedRoutes] },
  init(ctx) {
    setHttpClient(ctx.http);
    initGenerated(ctx);
    // El manifest se crea al importar (sin locale): al iniciar se re-etiqueta la navegación.
    catalogsModule.navigation.splice(
      0,
      catalogsModule.navigation.length,
      ...buildNavigation(ctx.i18n?.locale ?? DEFAULT_LOCALE),
    );
  },
});

export default catalogsModule;
