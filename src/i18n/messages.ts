import { defineMessages, type Messages } from '@konnectere/ui';

const es = {
  'nav.group': 'Catálogos',
  'page.title': 'Categorías',
  'page.description': 'La gestión de categorías se construye en la próxima etapa.',
} satisfies Messages;

const en: Record<keyof typeof es, string> = {
  'nav.group': 'Catalogs',
  'page.title': 'Categories',
  'page.description': 'Category management is built in the next stage.',
};

/** Catálogo del módulo: el namespace es su `id`, así el shell re-traduce el menú al cambiar de idioma. */
export const catalogosMessages = defineMessages('catalogos', { es, en });
