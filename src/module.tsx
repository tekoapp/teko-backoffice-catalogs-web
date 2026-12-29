import { defineModule, type KonnectereModule, type NavItem } from '@konnectere/contracts';
import {
  GENERATED_PERMISSIONS,
  generatedNavigation,
  generatedRoutes,
  initGenerated,
} from './generated';

export const BASE_PATH = '/catalogos';
const DEFAULT_LOCALE = 'es';

/** Navegación del módulo: un grupo con las pantallas generadas por `knx:crud` (una entrada por recurso con listado). */
function buildNavigation(locale: string): NavItem[] {
  return [
    {
      id: 'catalogos',
      label: 'Catalogos',
      path: BASE_PATH,
      icon: 'briefcase',
      order: 100,
      children: generatedNavigation(locale),
    },
  ];
}

/**
 * Manifest del MFE `catalogos` (basePath `/catalogos`, BFF `/api/catalogos/v1`). Nace vacío: las pantallas salen de
 * `pnpm knx:crud --openapi <url|archivo> --module catalogos --resources all --out <este repo>` (src/generated/). Las
 * pantallas propias se suman a `routes.private` y a la navegación junto a las generadas.
 */
export const catalogosModule: KonnectereModule = defineModule({
  id: 'catalogos',
  displayName: 'Catalogos',
  version: __MODULE_VERSION__,
  basePath: BASE_PATH,
  permissions: [...GENERATED_PERMISSIONS],
  navigation: buildNavigation(DEFAULT_LOCALE),
  routes: { private: [...generatedRoutes] },
  init(ctx) {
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
