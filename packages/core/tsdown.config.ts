import { defineConfig } from 'tsdown/config';

import { baseConfig } from '../../tsdown.config';

export default defineConfig({
  ...baseConfig,
  entry: ['src/index.ts', 'src/child_process.ts'],
});
