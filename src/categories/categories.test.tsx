/* eslint-disable no-restricted-syntax -- los colores son datos de prueba del contrato */
import { SessionProvider } from '@konnectere/auth-web';
import { createEventBus, createFetchHttpClient, type ModuleContext } from '@konnectere/contracts';
import { I18nProvider } from '@konnectere/ui';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { catalogsModule } from '../module';
import { category } from '../test/fixtures';

const API = '/api/catalogs/v1/categories';
const ALL = ['read', 'create', 'update', 'delete'].map((a) => `teko:categories.${a}`);
let permissions: string[] = ALL;
let rows = [category(1, { color: '#1a9c6b' }), category(2)];
let calls: { method: string; path: string; body: unknown }[] = [];

const problem = (status: number, detail: string) =>
  HttpResponse.json(
    { type: 'about:blank', title: 'Error', status, code: 'X', detail },
    { status, headers: { 'Content-Type': 'application/problem+json' } },
  );
const page = () => ({
  data: rows,
  total: rows.length,
  page: 1,
  pageSize: 20,
  totalPages: 1,
});
async function record(request: Request) {
  const text = await request.text();
  calls.push({
    method: request.method,
    path: new URL(request.url).pathname,
    body: text ? (JSON.parse(text) as unknown) : undefined,
  });
}
const found = (id: unknown) => rows.find((r) => String(r.id) === String(id));

const server = setupServer(
  http.get('/api/auth/v1/session', () =>
    HttpResponse.json({
      userId: 'u-1',
      provider: 'guardian',
      authMethod: 'oidc',
      username: 'ana',
      roles: [],
      permissions,
      expiresAt: Date.now() + 30 * 60_000,
    }),
  ),
  http.get(API, () => HttpResponse.json(page())),
  http.get(`${API}/:id`, ({ params }) => {
    const row = found(params.id);
    return row ? HttpResponse.json(row) : problem(404, 'No existe');
  }),
  http.post(API, async ({ request }) => {
    await record(request);
    return HttpResponse.json(category(3), { status: 201 });
  }),
  http.patch(`${API}/:id/:action`, async ({ request, params }) => {
    await record(request);
    return HttpResponse.json(found(params.id));
  }),
  http.patch(`${API}/:id`, async ({ request, params }) => {
    await record(request);
    return HttpResponse.json(found(params.id));
  }),
  http.delete(`${API}/:id`, async ({ request, params }) => {
    await record(request);
    rows = rows.filter((r) => String(r.id) !== String(params.id));
    return new HttpResponse(null, { status: 204 });
  }),
);

function Location() {
  return <output data-testid="location">{useLocation().pathname}</output>;
}

async function open(route: string, locale = 'es') {
  const context: ModuleContext = {
    http: createFetchHttpClient({ moduleId: 'catalogs' }),
    env: {},
    events: createEventBus(),
    session: { current: () => null, can: () => false, subscribe: () => () => undefined },
    i18n: { locale },
  };
  await catalogsModule.init?.(context);
  return render(
    <I18nProvider locale={locale} disablePersistence>
      <QueryClientProvider
        client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <MemoryRouter initialEntries={[route]}>
          <SessionProvider refetchInterval={false}>
            <Routes>
              <Route path="/catalogs">
                {catalogsModule.routes.private.map((r) => (
                  <Route
                    key={r.path ?? 'index'}
                    {...(r.path ? { path: r.path } : { index: true })}
                    element={r.element}
                  />
                ))}
              </Route>
            </Routes>
            <Location />
          </SessionProvider>
        </MemoryRouter>
      </QueryClientProvider>
    </I18nProvider>,
  );
}

const LIST = '/catalogs/categories';
const loaded = () => screen.findByText('Categoría 1');

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
beforeEach(() => {
  permissions = ALL;
  rows = [category(1, { color: '#1a9c6b' }), category(2)];
  calls = [];
});
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('pantallas de categorías', () => {
  it('la entrada del módulo redirige al listado con sus textos en español', async () => {
    await open('/catalogs');

    await loaded();
    expect(screen.getByTestId('location')).toHaveTextContent(LIST);
    expect(screen.getByRole('heading', { name: 'Categorías' })).toBeInTheDocument();
    expect(screen.getByTestId('color-swatch')).toBeInTheDocument();
  });

  it('muestra el listado en inglés cuando el idioma es en', async () => {
    await open(LIST, 'en');

    await loaded();
    expect(screen.getByRole('button', { name: 'New category' })).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: 'Visibility of Categoría 1' })).toBeChecked();
  });

  it('no ofrece búsqueda ni orden porque el core no los soporta', async () => {
    await open(LIST);

    await loaded();
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Nombre/ })).not.toBeInTheDocument();
  });

  it('cambia la visibilidad con toggle-visibility', async () => {
    await open(LIST);
    await loaded();

    await userEvent.click(screen.getByRole('switch', { name: 'Visibilidad de Categoría 1' }));

    await waitFor(() =>
      expect(calls).toEqual([
        { method: 'PATCH', path: `${API}/1/toggle-visibility`, body: undefined },
      ]),
    );
  });

  it('cambia el estado enviando { status } en el cuerpo', async () => {
    await open(LIST);
    await loaded();

    await userEvent.click(screen.getByRole('combobox', { name: 'Estado de Categoría 2' }));
    await userEvent.click(await screen.findByRole('option', { name: 'Inactiva' }));

    await waitFor(() =>
      expect(calls).toEqual([
        { method: 'PATCH', path: `${API}/2/status`, body: { status: 'INACTIVE' } },
      ]),
    );
  });

  it.each([
    [409, 'La categoría tiene dependencias', 'La categoría tiene dependencias'],
    [403, 'Forbidden', 'No tenés permiso para esta acción.'],
    [502, 'detalle interno', 'Ocurrió un error inesperado. Probá de nuevo.'],
  ])('muestra el motivo cuando una acción responde %i', async (status, detail, message) => {
    server.use(http.patch(`${API}/:id/:action`, () => problem(status, detail)));
    await open(LIST);
    await loaded();

    await userEvent.click(screen.getByRole('switch', { name: 'Visibilidad de Categoría 1' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
  });

  it('sin permiso de edición muestra estado y visibilidad como texto', async () => {
    permissions = ['teko:categories.read'];
    await open(LIST);
    await loaded();

    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: /Estado de/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Crear categoría' })).not.toBeInTheDocument();
    expect(screen.getAllByText('Activa')).toHaveLength(2);
  });

  it('sin permiso de lectura niega el acceso por URL directa', async () => {
    permissions = [];
    await open(LIST);

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.queryByText('Categoría 1')).not.toBeInTheDocument();
  });

  it('avisa acceso denegado cuando el core responde 403 al listar', async () => {
    server.use(http.get(API, () => problem(403, 'Forbidden')));

    await open(LIST);

    expect(await screen.findByText('No tenés permiso para esta acción.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('muestra error con reintento cuando el listado falla', async () => {
    server.use(http.get(API, () => problem(502, 'x')));

    await open(LIST);

    expect(await screen.findByText('No se pudieron cargar los datos.')).toBeInTheDocument();
  });

  it('muestra el estado vacío', async () => {
    rows = [];

    await open(LIST);

    expect(await screen.findByText('Todavía no hay categorías.')).toBeInTheDocument();
  });

  it('avisa que el registro no existe ante un 404', async () => {
    await open(`${LIST}/99`);

    expect(await screen.findByText('El registro no existe.')).toBeInTheDocument();
  });

  it('el detalle ofrece las mismas acciones al pie', async () => {
    await open(`${LIST}/1`);

    await userEvent.click(
      await screen.findByRole('switch', { name: 'Visibilidad de Categoría 1' }),
    );

    await waitFor(() => expect(calls.map((c) => c.path)).toEqual([`${API}/1/toggle-visibility`]));
  });

  it('crea una categoría con el color elegido', async () => {
    await open(`${LIST}/new`);

    await userEvent.type(await screen.findByRole('textbox', { name: /^Nombre/ }), 'Plomería');
    await userEvent.type(screen.getByRole('textbox', { name: 'Color' }), '#112233');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    await waitFor(() => expect(calls).toHaveLength(1));
    expect(calls[0]).toMatchObject({
      method: 'POST',
      path: API,
      body: { name: 'Plomería', color: '#112233' },
    });
  });

  it('en el alta "Visible" arranca encendido y se envía como true', async () => {
    await open(`${LIST}/new`);

    expect(await screen.findByRole('switch', { name: /^Visible/ })).toBeChecked();
    await userEvent.type(screen.getByRole('textbox', { name: /^Nombre/ }), 'Pintura');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    await waitFor(() => expect(calls).toHaveLength(1));
    expect(calls[0]?.body).toMatchObject({ isVisible: true });
  });

  it('en la edición "Visible" respeta el valor guardado', async () => {
    rows = [category(1, { isVisible: false })];

    await open(`${LIST}/1/edit`);

    expect(await screen.findByRole('switch', { name: /^Visible/ })).not.toBeChecked();
  });

  it('edita enviando PATCH y omite los campos vacíos', async () => {
    await open(`${LIST}/1/edit`);

    const name = await screen.findByRole('textbox', { name: /^Nombre/ });
    await userEvent.clear(name);
    await userEvent.type(name, 'Electricidad');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    await waitFor(() => expect(calls).toHaveLength(1));
    expect(calls[0]).toMatchObject({
      method: 'PATCH',
      path: `${API}/1`,
      body: { name: 'Electricidad', status: 'ACTIVE' },
    });
    expect(calls[0]?.body).not.toHaveProperty('description');
  });

  it('borra solo después de confirmar', async () => {
    await open(LIST);
    await loaded();

    await userEvent.click(screen.getByRole('button', { name: 'Eliminar Categoría 2' }));
    const dialog = await screen.findByRole('alertdialog');
    expect(calls).toEqual([]);
    await userEvent.click(within(dialog).getByRole('button', { name: 'Eliminar' }));

    await waitFor(() => expect(screen.queryByText('Categoría 2')).not.toBeInTheDocument());
    expect(calls).toMatchObject([{ method: 'DELETE', path: `${API}/2` }]);
  });
});
