import { ProblemError } from '@konnectere/contracts';
import { ErrorState, useT } from '@konnectere/ui';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { CATEGORIES_KEY, CRUD_NS } from './query-key';

const LIST_KEY = [...CATEGORIES_KEY, 'list'] as const;
const isForbidden = (error: unknown) => error instanceof ProblemError && error.status === 403;

/**
 * El listado generado muestra cualquier fallo como error genérico con reintento. Si el core responde 403
 * (la sesión de la UI tiene el permiso pero el backend no), acá se reemplaza por el mensaje de acceso denegado.
 */
export function ListGate({ children }: { children: ReactNode }) {
  const t = useT(CRUD_NS);
  const queryClient = useQueryClient();
  const cache = queryClient.getQueryCache();
  const forbidden = useSyncExternalStore(
    (onChange) => cache.subscribe(onChange),
    () => cache.findAll({ queryKey: LIST_KEY }).some((q) => isForbidden(q.state.error)),
  );
  // Al salir de la pantalla se descarta el 403 para volver a consultar la próxima vez.
  useEffect(
    () => () =>
      queryClient.removeQueries({ queryKey: LIST_KEY, predicate: (q) => q.state.error !== null }),
    [queryClient],
  );
  if (forbidden) return <ErrorState title={t('crud.forbidden')} description="" />;
  return children;
}
