import { moduleSchema } from '@konnectere/contracts';
import { describe, expect, it } from 'vitest';
import { catalogosModule } from './module';

describe('manifest catalogosModule', () => {
  it('cumple el contrato: id, basePath, rutas relativas y permisos del módulo', () => {
    expect(() => moduleSchema.parse(catalogosModule)).not.toThrow();
    expect(catalogosModule).toMatchObject({ id: 'catalogos', basePath: '/catalogos' });
    const paths = catalogosModule.routes.private.map((r) => r.path ?? '(index)');
    expect(paths.every((p) => !p.startsWith('/'))).toBe(true);
    expect((catalogosModule.permissions ?? []).every((p) => p.startsWith('catalogos:'))).toBe(true);
  });

  it('la navegación agrupa las pantallas bajo /catalogos', () => {
    const [group] = catalogosModule.navigation;
    expect(group?.path).toBe('/catalogos');
    expect((group?.children ?? []).every((i) => i.path.startsWith('/catalogos'))).toBe(true);
  });
});
