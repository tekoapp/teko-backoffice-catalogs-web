import {
  createEventBus,
  createFetchHttpClient,
  moduleSchema,
  type ModuleContext,
} from '@konnectere/contracts';
import { describe, expect, it } from 'vitest';
import { getHttpClient } from './api/client';
import { catalogsModule } from './module';

const context = (locale: string): ModuleContext => ({
  http: createFetchHttpClient({ moduleId: 'catalogs' }),
  env: {},
  events: createEventBus(),
  session: { current: () => null, can: () => false, subscribe: () => () => undefined },
  i18n: { locale },
});

describe('manifest catalogsModule', () => {
  it('cumple el contrato: id, basePath y rutas relativas', () => {
    expect(() => moduleSchema.parse(catalogsModule)).not.toThrow();
    expect(catalogsModule).toMatchObject({ id: 'catalogs', basePath: '/catalogs' });
    const paths = catalogsModule.routes.private.map((r) => r.path ?? '(index)');
    expect(paths.every((p) => !p.startsWith('/'))).toBe(true);
  });

  it('protege la entrada del menú con teko:categories.read', () => {
    const [item] = catalogsModule.navigation;

    expect(item).toMatchObject({ path: '/catalogs', permission: 'teko:categories.read' });
    expect(catalogsModule.permissions).toContain('teko:categories.read');
  });

  it('al iniciar usa el cliente HTTP con base /api/catalogs/v1', async () => {
    await catalogsModule.init?.(context('es'));

    expect(getHttpClient().baseUrl).toBe('/api/catalogs/v1');
  });

  it.each([
    ['es', 'Catálogos'],
    ['en', 'Catalogs'],
    ['pt', 'Catálogos'],
  ])('al iniciar etiqueta el menú según el idioma %s', async (locale, label) => {
    await catalogsModule.init?.(context(locale));

    expect(catalogsModule.navigation[0]?.label).toBe(label);
  });
});
