import { SessionProvider } from '@konnectere/auth-web';
import { createEventBus, createFetchHttpClient } from '@konnectere/contracts';
import '@konnectere/ui/styles.css';
import { I18nProvider, ThemeProvider } from '@konnectere/ui';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router';
import { catalogsModule } from '../../src/module';

// Monta el módulo como lo haría el shell, con los mismos providers. La API se simula desde Playwright.
const locale = new URLSearchParams(window.location.search).get('lang') ?? 'es';

await catalogsModule.init?.({
  http: createFetchHttpClient({ moduleId: 'catalogs' }),
  env: {},
  events: createEventBus(),
  session: { current: () => null, can: () => false, subscribe: () => () => undefined },
  i18n: { locale },
});

createRoot(document.getElementById('root') as HTMLElement).render(
  <ThemeProvider disablePersistence>
    <I18nProvider locale={locale} disablePersistence>
      <QueryClientProvider
        client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <BrowserRouter>
          <SessionProvider>
            <Routes>
              <Route path={catalogsModule.basePath}>
                {catalogsModule.routes.private.map((route) => (
                  <Route
                    key={route.path ?? 'index'}
                    {...(route.path ? { path: route.path } : { index: true })}
                    element={route.element}
                  />
                ))}
              </Route>
            </Routes>
          </SessionProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </I18nProvider>
  </ThemeProvider>,
);
