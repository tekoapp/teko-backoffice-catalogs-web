import { konnectereConfig } from '@konnectere/e2e-kit';

export default konnectereConfig({
  port: 5306,
  webServer: ({ port }) =>
    `pnpm exec vite build --config e2e/harness/vite.config.ts && pnpm exec vite preview --config e2e/harness/vite.config.ts --port ${port} --strictPort`,
});
