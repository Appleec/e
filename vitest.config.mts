import tsconfigPaths from 'vite-tsconfig-paths';
import { configDefaults, defineConfig } from 'vitest/config';

// https://vitest.zhcndoc.com/guide/
export default defineConfig({
  plugins: [tsconfigPaths()],
  optimizeDeps: {
    entries: [],
  },
  test: {
    // https://vitest.zhcndoc.com/config/#exclude
    exclude: [
      ...configDefaults.exclude,
      '**/node_modules/**',
      '**/dist/**',
      '**/.{idea,git,cache,output,temp}/**',
      '**/{rollup,vite,vitest,jest,babel,eslint,prettier}.config.*',
    ],
    allowOnly: true,
    experimental: { preParse: true },
    clearMocks: true,
    restoreMocks: true,
    // https://vitest.zhcndoc.com/config/#coverage
    coverage: {
      provider: 'istanbul',
    },
  },
});
