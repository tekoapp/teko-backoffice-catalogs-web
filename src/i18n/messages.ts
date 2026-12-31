import { defineMessages, type Messages } from '@konnectere/ui';

const es = {
  'nav.group': 'Catálogos',
  'palette.newCategory': 'Crear categoría',
} satisfies Messages;

const en: Record<keyof typeof es, string> = {
  'nav.group': 'Catalogs',
  'palette.newCategory': 'Create category',
};

/** Catálogo del módulo: el namespace es su `id`, así el shell re-traduce el menú al cambiar de idioma. */
export const catalogsMessages = defineMessages('catalogs', { es, en });
