// knx:generated — no editar: se regenera con `pnpm knx:crud` (personalizar en *.overrides.tsx)
import { ResourceDetailPage } from '../_kit/detail-view';
import { categoriesClient, categoriesResource } from './resource';

export default function CategoriesDetailPage() {
  return <ResourceDetailPage resource={categoriesResource} client={categoriesClient} />;
}
