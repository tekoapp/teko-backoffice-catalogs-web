import { defineModule, type KonnectereModule, type NavItem } from '@konnectere/contracts';
import { setHttpClient } from './api/client';
import {
  GENERATED_PERMISSIONS,
  generatedNavigation,
  generatedRoutes,
  initGenerated,
} from './generated';
import { catalogosMessages } from './i18n/messages';
import { PlaceholderPage } from './pages/PlaceholderPage';
import { PAGE_PERMISSION } from './permissions';

export const BASE_PATH = '/catalogos';
const DEFAULT_LOCALE = 'es';

/** Navegación del módulo: la entrada del grupo, con las pantallas generadas por `knx:crud` como hijas. */
function buildNavigation(locale: string): NavItem[] {
  const { es, ...others } = catalogosMessages.messages;
  return [
    {
      id: 'catalogos',
      label: (others[locale] ?? es)?.['nav.group'] ?? 'Catálogos',
      path: BASE_PATH,
      icon: 'briefcase',
      order: 300,
      permission: PAGE_PERMISSION,
      children: generatedNavigation(locale),
    },
  ];
}

/** Manifest del MFE `catalogos` (basePath `/catalogos`, BFF `/api/catalogos/v1`). */
export const catalogosModule: KonnectereModule = defineModule({
  id: 'catalogos',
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
    catalogosModule.navigation.splice(
      0,
      catalogosModule.navigation.length,
      ...buildNavigation(ctx.i18n?.locale ?? DEFAULT_LOCALE),
    );
  },
});

export default catalogosModule;
