import { usePermission } from '@konnectere/auth-web';
import { ProblemError } from '@konnectere/contracts';
import {
  Badge,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  useT,
} from '@konnectere/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { CustomFieldProps } from '../generated/_kit/descriptor';
import type { CategoryDto, CategoryDtoStatus } from '../generated/categories/types';
import { changeStatus, toggleVisibility } from './api';
import { CATEGORIES_KEY, CRUD_NS } from './query-key';

const STATUSES: readonly CategoryDtoStatus[] = ['ACTIVE', 'INACTIVE', 'PENDING'];
const UPDATE = 'teko:categories.update';
const HEX_COLOR = /^#[0-9a-f]{6}$/i;

/** Mutación de una acción: refresca listado y detalle, y expone el motivo si falla. */
function useAction<V>(run: (value: V) => Promise<unknown>) {
  const t = useT(CRUD_NS);
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: run,
    onSettled: () => queryClient.invalidateQueries({ queryKey: CATEGORIES_KEY }),
  });
  const { error } = mutation;
  let message: string | undefined;
  if (error instanceof ProblemError && error.status === 403) message = t('crud.forbidden');
  else if (error instanceof ProblemError && error.status < 500)
    message = error.problem.detail ?? error.problem.title;
  else if (error) message = t('crud.unexpectedError');
  return { mutation, message };
}

function ActionError({ message }: { message: string | undefined }) {
  return message ? (
    <span role="alert" className="block text-xs text-destructive">
      {message}
    </span>
  ) : null;
}

/** Visibilidad: interruptor con `toggle-visibility`; sin permiso, solo texto. */
export function VisibilityCell({ category }: { category: CategoryDto }) {
  const t = useT(CRUD_NS);
  const canUpdate = usePermission(UPDATE);
  const { mutation, message } = useAction(() => toggleVisibility(category.id));
  if (!canUpdate) return <span>{t(category.isVisible ? 'crud.yes' : 'crud.no')}</span>;
  return (
    <div>
      <Switch
        aria-label={t('categories.actions.visibility', { name: category.name })}
        checked={category.isVisible}
        disabled={mutation.isPending}
        onCheckedChange={() => mutation.mutate(undefined)}
      />
      <ActionError message={message} />
    </div>
  );
}

/** Estado: selector con `PATCH status`; sin permiso, solo la etiqueta. */
export function StatusCell({ category }: { category: CategoryDto }) {
  const t = useT(CRUD_NS);
  const canUpdate = usePermission(UPDATE);
  const { mutation, message } = useAction((status: CategoryDtoStatus) =>
    changeStatus(category.id, status),
  );
  const label = (status: CategoryDtoStatus) => t(`categories.enums.status.${status}`);
  if (!canUpdate) return <Badge variant="outline">{label(category.status)}</Badge>;
  return (
    <div>
      <Select
        value={category.status}
        disabled={mutation.isPending}
        onValueChange={(v) => mutation.mutate(v as CategoryDtoStatus)}
      >
        <SelectTrigger
          aria-label={t('categories.actions.status', { name: category.name })}
          className="w-36"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {STATUSES.map((status) => (
            <SelectItem key={status} value={status}>
              {label(status)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <ActionError message={message} />
    </div>
  );
}

/** Ícono: el core guarda un nombre o un emoji; se muestra tal cual. */
export function IconCell({ category }: { category: CategoryDto }) {
  return <span>{category.icon ?? '—'}</span>;
}

export function ColorCell({ category }: { category: CategoryDto }) {
  const { color } = category;
  if (!color) return <span>—</span>;
  return (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden="true"
        data-testid="color-swatch"
        className="inline-block h-4 w-4 rounded-full border border-border"
        style={{ backgroundColor: color }}
      />
      {color}
    </span>
  );
}

/** Color del formulario: selector nativo más el valor escrito (el core acepta texto libre). */
export function ColorField({ label, value, onChange, onBlur, name }: CustomFieldProps) {
  const text = typeof value === 'string' ? value : '';
  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        aria-label={`${label} (selector)`}
        value={HEX_COLOR.test(text) ? text : ''}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-12 cursor-pointer rounded-md border border-border"
      />
      <Input aria-label={label} name={name} value={text} onChange={onChange} onBlur={onBlur} />
    </div>
  );
}

/** Acciones al pie del detalle: las mismas del listado. */
export function CategoryActions({ record }: { record: CategoryDto }) {
  const t = useT(CRUD_NS);
  const canUpdate = usePermission(UPDATE);
  if (!canUpdate) return null;
  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="flex items-center gap-2 text-sm">
        {t('categories.fields.isVisible')}
        <VisibilityCell category={record} />
      </div>
      <div className="flex items-center gap-2 text-sm">
        {t('categories.fields.status')}
        <StatusCell category={record} />
      </div>
    </div>
  );
}
