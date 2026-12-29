# teko-backoffice-catalogs-web

Micro frontend del grupo **Catálogos** del backoffice de TekoApp (basePath `/catalogs`, permiso de entrada `teko:categories.read`).
Se publica como `@tekoapp/teko-backoffice-catalogs-web` en GitHub Packages (debe quedar privado, ver "Publicación") y lo compone `teko-backoffice-shell`.
Hoy tiene **Categorías**: listado, detalle, alta, edición y baja, con visibilidad y estado como acciones.

## Piezas

- `src/module.tsx`: manifest (navegación, rutas, permisos).
- `src/api/client.ts`: cliente HTTP con base `/api/catalogs/v1` (core-bff).
- `src/i18n/messages.ts`: textos es/en (namespace `catalogs`).
- `src/generated/`: salida de `knx:crud` (ver "Pantallas generadas").
- `src/categories/`: lo propio de Categorías (acciones, celdas, aviso de 403).
- `openapi/catalogs.openapi.json`: copia del contrato que publica el core-bff.

## Correr en local

Requiere Node 24 (`.nvmrc`) y pnpm 12.29.0. No necesita token: no instala nada de GitHub Packages.

```bash
pnpm install --frozen-lockfile
pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm build
pnpm dev   # remote de Module Federation en http://localhost:5176
```

Para verlo dentro del shell antes de publicarlo: `pnpm build && pnpm pack` y, en el shell, apuntar temporalmente la
dependencia `@tekoapp/catalogs-web` al `.tgz` (sin commitear).

## Pantallas generadas

Se generan con `knx:crud` de [konnectere-platform](https://github.com/konnectere/konnectere-platform/blob/master/docs/guide/crud.md),
desde un checkout de ese repo, en el commit que fija el job `crud-check` de `ci.yml`. Cuando cambia el contrato, copiar el
OpenAPI nuevo a `openapi/` y regenerar:

```bash
node <konnectere-platform>/scripts/crud.mjs --out .          # regenera con lo guardado en crud.config.json
node <konnectere-platform>/scripts/crud.mjs --out . --check  # lo que corre CI
```

No editar `src/generated/`, salvo `categories/categories.overrides.tsx`. Si se vuelve a pasar `--base-path` desde Git Bash,
anteponer `MSYS_NO_PATHCONV=1`.

Ajustes locales porque el generador no cubre el contrato:

| Caso                                                                                 | Ajuste                                                                     |
| ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `--module teko` (permisos `teko:categories.*`) hace esperar el BFF en `/api/teko/v1` | `src/categories/http.ts` entrega el cliente del shell (`/api/catalogs/v1`) |
| `toggle-visibility` y `status` no son CRUD                                           | celdas y pie del detalle en `src/categories/cells.tsx`                     |
| En el alta, "Visible" debe arrancar encendido                                        | `src/categories/defaults.ts`                                               |
| Un 403 del core al listar se vería como error genérico                               | `src/categories/list-gate.tsx`                                             |

Límites conocidos:

- Sin búsqueda ni orden: el core no los soporta.
- En la edición no se pueden vaciar descripción, ícono, color ni categoría padre: el contrato no admite `null`.
- Los textos generados usan el namespace `teko-crud`.

## Pruebas e2e

`pnpm test:e2e` levanta el arnés de `e2e/harness` en el puerto 5306 (`E2E_PORT` lo cambia), que monta el módulo sin shell;
la sesión y el BFF se simulan desde Playwright. La primera vez: `pnpm exec playwright install chromium`.

## Publicación

`release.yml` publica con semantic-release: `develop` -> `beta`, `qa` -> `next`, `master` -> `latest`. Mientras no
exista un tag `v*` no publica nada (lo controla `scripts/has-release-tag.mjs`): así la primera versión es la `0.1.0`
que fija el shell y no una `1.0.0` automática.

Primera publicación, en este orden:

1. En la organización `tekoapp` (Settings -> Packages), permitir crear solo paquetes privados. Un paquete que se hace
   público no puede volver a ser privado.
2. Pushear `master`, `qa` y `develop`. El job de release termina con un aviso y sin publicar.
3. Desde `master`, publicar a mano (el token necesita `write:packages`) y etiquetar:

```bash
pnpm install --frozen-lockfile && pnpm build
env "npm_config_//npm.pkg.github.com/:_authToken=$(gh auth token)" pnpm publish --no-git-checks
git tag v0.1.0 && git push origin v0.1.0
```

4. Verificar que el paquete sea privado (`publishConfig.access` no lo decide en GitHub Packages):
   `gh api /orgs/tekoapp/packages/npm/teko-backoffice-catalogs-web --jq .visibility`.
5. En "Manage Actions access" del paquete, dar lectura al repo `teko-backoffice-shell`.

A partir de ahí semantic-release continúa desde `v0.1.0`.

## GitHub Actions

| Variable                                                                 | Apaga (con `false`)                               | Sin definir                     |
| ------------------------------------------------------------------------ | ------------------------------------------------- | ------------------------------- |
| `ACTIONS_ENABLED`                                                        | todos los jobs                                    | encendido                       |
| `ACTIONS_ON_PRIVATE`                                                     | (con `true` permite correr si el repo es privado) | en privado no corre nada        |
| `SECURITY_SCAN_ENABLED`                                                  | gitleaks, Trivy, jscpd, CodeQL, dependency-review | encendido                       |
| `RELEASE_ENABLED`                                                        | release y publicación del paquete                 | encendido                       |
| `E2E_ENABLED`                                                            | pruebas e2e (PR, `qa` y `master`)                 | encendido                       |
| `CRUD_CHECK_ENABLED`                                                     | comprobación de lo generado por `knx:crud`        | encendido                       |
| `MFE_NOTIFY_ENABLED`                                                     | **al revés**: solo con `true` avisa al shell      | apagado                         |
| `MFE_SHELL_REPO`                                                         | (no apaga) repo del shell a avisar                | `tekoapp/teko-backoffice-shell` |
| `SECURITY_CODEQL`, `SECURITY_DEPENDENCY_REVIEW`, `SECURITY_SARIF_UPLOAD` | con `true` los activa en privado                  | solo en público                 |

Secretos: `GH_TOKEN` (opcional; sin él el release no commitea `CHANGELOG.md`/`package.json`), `MFE_DISPATCH_TOKEN`
(Contents: write sobre el shell, solo si se enciende el aviso). La publicación usa `GITHUB_TOKEN`.

Con el plan Free de GitHub, las variables y los secretos de organización no llegan a repos privados. Al pasar este
repo a privado, para volver a encender el CI hay que cargar en el propio repo `ACTIONS_ON_PRIVATE=true` y los secretos que se usen (`GH_TOKEN`, `MFE_DISPATCH_TOKEN`) (o
subir de plan). El apagado por defecto no depende de esa carga.
