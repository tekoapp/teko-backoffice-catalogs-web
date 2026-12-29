// knx:generated — no editar: se regenera con `pnpm knx:crud` (personalizar en *.overrides.tsx)
import { ResourceFormPage } from '../_kit/form-view';
import { categoriesClient, categoriesResource } from './resource';

export default function CategoriesEditPage() {
  return <ResourceFormPage resource={categoriesResource} client={categoriesClient} mode="edit" />;
}
