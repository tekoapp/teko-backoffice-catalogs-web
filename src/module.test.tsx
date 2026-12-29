import {
  createEventBus,
  createFetchHttpClient,
  moduleSchema,
  type ModuleContext,
} from '@konnectere/contracts';
import { describe, expect, it } from 'vitest';
import { getHttpClient } from './api/client';
import { catalogosModule } from './module';

const context = (locale: string): ModuleContext => ({
  http: createFetchHttpClient({ moduleId: 'catalogos' }),
  env: {},
  events: createEventBus(),
  session: { current: () => null, can: () => false, subscribe: () => () => undefined },
  i18n: { locale },
});

describe('manifest catalogosModule', () => {
  it('cumple el contrato: id, basePath y rutas relativas', () => {
    expect(() => moduleSchema.parse(catalogosModule)).not.toThrow();
    expect(catalogosModule).toMatchObject({ id: 'catalogos', basePath: '/catalogos' });
    const paths = catalogosModule.routes.private.map((r) => r.path ?? '(index)');
    expect(paths.every((p) => !p.startsWith('/'))).toBe(true);
  });

  it('protege la entrada del menú con teko:categories.read', () => {
    const [item] = catalogosModule.navigation;

    expect(item).toMatchObject({ path: '/catalogos', permission: 'teko:categories.read' });
    expect(catalogosModule.permissions).toContain('teko:categories.read');
  });

  it('al iniciar usa el cliente HTTP con base /api/catalogos/v1', async () => {
    await catalogosModule.init?.(context('es'));

    expect(getHttpClient().baseUrl).toBe('/api/catalogos/v1');
  });

  it.each([
    ['es', 'Catálogos'],
    ['en', 'Catalogs'],
    ['pt', 'Catálogos'],
  ])('al iniciar etiqueta el menú según el idioma %s', async (locale, label) => {
    await catalogosModule.init?.(context(locale));

    expect(catalogosModule.navigation[0]?.label).toBe(label);
  });
});
