import { expect, mockJson, problem, test } from '@konnectere/e2e-kit';
import type { Page } from '@playwright/test';
import { category } from '../src/test/fixtures';

const LIST = '/catalogs/categories';
const API = String.raw`/api/catalogs/v1/categories`;
const ALL = ['read', 'create', 'update', 'delete'].map((a) => `teko:categories.${a}`);

interface Call {
  method: string;
  path: string;
  body: unknown;
}

/** BFF simulado con el contrato normalizado; devuelve las mutaciones recibidas. */
async function mockBff(page: Page): Promise<Call[]> {
  let rows = [category(1, { color: '#1a9c6b' }), category(2)];
  const calls: Call[] = [];
  await mockJson(page, 'GET', new RegExp(`${API}\\?`), () => ({
    body: { data: rows, total: rows.length, page: 1, pageSize: 20, totalPages: 1 },
  }));
  for (const method of ['POST', 'PATCH', 'DELETE']) {
    await mockJson(page, method, new RegExp(`${API}(/.*)?$`), (route) => {
      const request = route.request();
      const path = new URL(request.url()).pathname;
      calls.push({ method, path, body: request.postDataJSON() as unknown });
      if (method === 'DELETE') {
        rows = rows.filter((row) => !path.endsWith(`/${row.id}`));
        return { status: 204 };
      }
      return { status: method === 'POST' ? 201 : 200, body: rows[0] };
    });
  }
  return calls;
}

test.use({ sessionMock: 'route', failOnProblems: false });

test.describe('con todos los permisos', () => {
  test.use({ sessionPermissions: ALL });

  test('cambia visibilidad y estado desde el listado', async ({ page }) => {
    const calls = await mockBff(page);
    await page.goto('/catalogs');
    await expect(page).toHaveURL(new RegExp(`${LIST}$`));

    await page.getByRole('switch', { name: 'Visibilidad de Categoría 1' }).click();
    await page.getByRole('combobox', { name: 'Estado de Categoría 2' }).click();
    await page.getByRole('option', { name: 'Inactiva' }).click();

    await expect
      .poll(() => calls)
      .toEqual([
        { method: 'PATCH', path: `${API}/1/toggle-visibility`, body: null },
        { method: 'PATCH', path: `${API}/2/status`, body: { status: 'INACTIVE' } },
      ]);
  });

  test('crea una categoría', async ({ page }) => {
    const calls = await mockBff(page);
    await page.goto(LIST);

    await page.getByRole('button', { name: 'Crear categoría' }).click();
    await page.getByRole('textbox', { name: /^Nombre/ }).fill('Plomería');
    await page.getByRole('button', { name: 'Guardar' }).click();

    await expect.poll(() => calls.at(0)?.body).toMatchObject({ name: 'Plomería', isVisible: true });
  });

  test('borra con confirmación', async ({ page }) => {
    const calls = await mockBff(page);
    await page.goto(LIST);

    await page.getByRole('button', { name: 'Eliminar Categoría 2' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Eliminar' }).click();

    await expect(page.getByRole('link', { name: 'Categoría 2' })).toHaveCount(0);
    expect(calls).toMatchObject([{ method: 'DELETE', path: `${API}/2` }]);
  });

  test('muestra los textos en inglés', async ({ page }) => {
    await mockBff(page);

    await page.goto(`${LIST}?lang=en`);

    await expect(page.getByRole('heading', { name: 'Categories' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'New category' })).toBeVisible();
  });

  test('avisa acceso denegado cuando el core responde 403', async ({ page }) => {
    await mockJson(page, 'GET', new RegExp(`${API}\\?`), {
      status: 403,
      body: problem(403, 'Forbidden'),
    });

    await page.goto(LIST);

    await expect(page.getByText('No tenés permiso para esta acción.')).toBeVisible();
  });
});

test.describe('solo lectura', () => {
  test.use({ sessionPermissions: ['teko:categories.read'] });

  test('no ofrece crear, editar, borrar ni acciones', async ({ page }) => {
    await mockBff(page);

    await page.goto(LIST);

    await expect(page.getByRole('link', { name: 'Categoría 1' })).toBeVisible();
    await expect(page.getByRole('switch')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^(Crear|Editar|Eliminar)/ })).toHaveCount(0);
  });
});

test.describe('sin permisos', () => {
  test.use({ sessionPermissions: [] });

  test('niega el acceso por URL directa', async ({ page }) => {
    await mockBff(page);

    await page.goto(LIST);

    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page.getByText('Categoría 1')).toHaveCount(0);
  });
});
