import type { HttpClient, ModuleContext } from '@konnectere/contracts';

/**
 * `knx:crud` usa `--module teko` para que los permisos sean `teko:categories.*`, pero eso hace que espere el BFF en
 * `/api/teko/v1` y descarte el cliente del shell. Se le entrega el mismo cliente (que ya apunta a
 * `/api/catalogs/v1`) anunciando la base que espera.
 */
export function crudContext(ctx: ModuleContext): ModuleContext {
  const http: HttpClient = { ...ctx.http, baseUrl: '/api/teko/v1' };
  return { ...ctx, http };
}
