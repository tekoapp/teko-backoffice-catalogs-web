# teko-backoffice-catalogos-web

Micro frontend del módulo `catalogos` (basePath `/catalogos`). Habla con su BFF (`/api/catalogos/v1`) con el `http` del
`ModuleContext` (cookie de sesión + CSRF). Nace vacío desde la plantilla `mfe-web` de platform: las pantallas se generan
desde el OpenAPI del sistema.

## Generar las pantallas

Desde platform (ver `docs/guide/crud.md`):

```bash
pnpm knx:crud --openapi <url|archivo> --module catalogos --resources all --out <este repo> --proxy <repo catalogos-bff>
```

Escribe `src/generated/` (lista, detalle, alta/edición, baja, i18n, mocks MSW y tests) y reemplaza el marcador vacío
`src/generated/index.ts`. El manifest (`src/module.tsx`) ya integra `generatedRoutes`, `generatedNavigation(locale)`,
`GENERATED_PERMISSIONS` e `initGenerated(ctx)`. Personalizar en `src/generated/<recurso>/<recurso>.overrides.tsx` (nunca se
pisa). En CI: `pnpm knx:crud --check --out .` falla si lo generado quedó atrás del OpenAPI.

## Desarrollo

```bash
pnpm install
pnpm typecheck && pnpm test && pnpm build
```

El shell lo registra como `catalogosModule` (build-time, `src/modules/registry.ts`); publicar el paquete antes del
primer `pnpm install` del shell.
