import config from '@elinzy/eslint-config/base';
import { defineConfig } from '@elinzy/eslint-config/utils';

export default defineConfig([
  ...config,
  // Custom config
  {
    name: 'e/config/typescript/typescript-eslint/strict',
    files: ['**/*.ts'],
    rules: {
      '@typescript-eslint/prefer-nullish-coalescing': 'off',
    },
  },
]);
