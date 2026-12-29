// knx:generated — no editar: se regenera con `pnpm knx:crud` (personalizar en *.overrides.tsx)
import { ResourceListPage } from '../_kit/list-view';
import { categoriesClient, categoriesResource } from './resource';

export default function CategoriesListPage() {
  return <ResourceListPage resource={categoriesResource} client={categoriesClient} />;
}
