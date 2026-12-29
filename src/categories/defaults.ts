import { categoriesResource } from '../generated';

/**
 * En el alta, "Visible" arranca encendido. El contrato no declara ese valor por defecto y los overrides de
 * `knx:crud` no permiten fijarlo, así que se completa sobre el descriptor generado.
 */
export function applyCategoryDefaults(): void {
  const field = categoriesResource.createFields.find((f) => f.name === 'isVisible');
  if (field) Object.assign(field, { default: true });
}
