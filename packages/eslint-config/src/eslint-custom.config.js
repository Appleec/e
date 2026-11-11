import { generalConfig } from './eslint/general.eslint.js';
import { importConfig } from './eslint/import.eslint.js';
import { jsConfig } from './eslint/javascript.eslint.js';
import { nodeConfig } from './eslint/node.eslint.js';
import { prettierConfig } from './eslint/prettier.eslint.js';
import { tsConfig } from './eslint/typescript.eslint.js';
import { defineConfig, gitIgnoreFile } from './eslint-utils.js';

export default defineConfig([
  gitIgnoreFile,
  ...jsConfig,
  ...tsConfig,
  ...nodeConfig,
  ...importConfig,
  ...generalConfig,
  ...prettierConfig,
  // Custom config
  {
    name: 'e/config/private',
    files: ['**/*.{ts,cts,mts,tsx}'],
    rules: {
      '@typescript-eslint/prefer-nullish-coalescing': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      'no-restricted-imports': 'off',
    },
  },
  // Disable extensions in module files
  {
    name: 'e/import-x/disable-extensions-in-module-files',
    files: ['**/*.{js,ts,cts,mts,tsx}'],
    rules: { 'import-x/extensions': 'off' },
  },
  // Disable relative packages for ESLint, Prettier and Lint Staged
  {
    name: 'e/import-x/disable-relative-packages-for-configs',
    files: [
      '**/eslint.config.*',
      '**/prettier.config.*',
      '**/lint-staged.config.*',
      '**/tsdown.config.*',
    ],
    rules: { 'import-x/no-relative-packages': 'off' },
  },
]);
