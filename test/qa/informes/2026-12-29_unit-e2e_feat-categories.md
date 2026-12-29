# Informe de pruebas: categorías

| Dato          | Valor                                                     |
| ------------- | --------------------------------------------------------- |
| Fecha         | 2026-12-29                                                |
| Rama / commit | feat/categories / 4ead3c5                                 |
| Entorno       | Windows 11, local, Node 24.24.0, pnpm 12.29.0, sin Docker |
| Comando       | `pnpm test` y `pnpm test:e2e` (Chromium, BFF simulado)    |
| Ejecutor      | agente implementador                                      |

## Unitarias

Totales: 33 pasaron, 0 fallaron, 0 omitidos, de 33 (4 archivos; líneas 77,39%, sentencias 71,83%).

| Archivo                                      | Qué cubre                                                           |
| -------------------------------------------- | ------------------------------------------------------------------- |
| src/categories/categories.test.tsx           | acciones, permisos, 403/404/error/vacío, alta, edición y baja (MSW) |
| src/generated/categories/categories.test.tsx | pruebas generadas por knx:crud                                      |
| src/module.test.tsx                          | manifest, menú e idioma                                             |
| scripts/has-release-tag.test.mjs             | publicación solo con tag                                            |

## E2E

7 pasaron, 0 fallaron, de 7 (`e2e/categories.spec.ts`): visibilidad y estado, alta, baja con confirmación, inglés,
403 del core, solo lectura y acceso directo sin permiso.

## Otras comprobaciones

Lint sin errores ni advertencias; typecheck, format check, build, build:remote, presupuesto de tamaño
(26,18 KB gzip de 50), verify:forbidden y `pnpm audit` (nivel alto) en verde. `knx:crud --check` al día, también desde
un clon limpio del generador en el commit que fija CI.

## Defectos

Ninguno abierto.

## Observaciones

- El e2e usa un BFF simulado: no se probó contra el core-bff real ni dentro del shell.
- Los workflows nuevos no se ejecutaron en GitHub Actions.
- En la edición no se pueden vaciar los campos opcionales: el contrato no admite `null`.

## Veredicto

APROBADO CON OBSERVACIONES: todo en verde en la última corrida; pendiente lo listado arriba.

## Segunda corrida: visible por defecto

Rama / commit: feat/categories / df3d314. Mismo entorno que la corrida anterior.

Cambio verificado: en el alta, "Visible" arranca encendido; la edición respeta el valor guardado. El caso del alta falló
antes del cambio y pasa después.

Totales: 35 pasaron, 0 fallaron, de 35 (4 archivos; líneas 77,51%). E2E: 7 de 7. Lint, typecheck, format check, build,
build:remote, presupuesto de tamaño y verify:forbidden en verde.

Veredicto: APROBADO CON OBSERVACIONES. Siguen abiertas las observaciones de la primera corrida.
