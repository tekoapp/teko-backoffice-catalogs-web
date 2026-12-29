import { defineMessages, type Messages } from '@konnectere/ui';

const es = {
  'nav.group': 'Catálogos',
} satisfies Messages;

const en: Record<keyof typeof es, string> = {
  'nav.group': 'Catalogs',
};

/** Catálogo del módulo: el namespace es su `id`, así el shell re-traduce el menú al cambiar de idioma. */
export const catalogsMessages = defineMessages('catalogs', { es, en });
