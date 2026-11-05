import { configs, plugins } from '@elinzy/eslint-config-extended';
import js from '@eslint/js';
import promisePlugin from 'eslint-plugin-promise';
import unicornPlugin from 'eslint-plugin-unicorn';

import { defineConfig } from '../eslint-utils.js';

const promiseConfig = defineConfig([
  // Promise config
  promisePlugin.configs['flat/recommended'],
]);

const unicornConfig = defineConfig([
  // Unicorn config
  unicornPlugin.configs.recommended,
  // Unicorn rules
  {
    name: 'e/unicorn/rules',
    rules: {
      'unicorn/filename-case': [
        'error',
        {
          cases: {
            kebabCase: true,
            camelCase: true,
            pascalCase: true,
            snakeCase: true,
          },
          multipleFileExtensions: false,
        },
      ],
      'unicorn/prevent-abbreviations': 'off',
      'unicorn/no-null': 'off',
      'unicorn/no-array-reduce': 'off',
      'unicorn/consistent-function-scoping': 'off',
      // NOTE: REMOVE WHEN WE SHIFT TO NODE 20
      'unicorn/no-array-sort': 'off',
      'unicorn/no-process-exit': 'off',
    },
  },
  // Disable for Prettier and Lint Staged config files
  {
    name: 'e/unicorn/disable-for-prettier-lint-staged',
    files: ['**/prettier.config.*', '**/lint-staged.config.*'],
    rules: {
      'unicorn/prefer-export-from': 'off',
    },
  },
]);

export const jsConfig = defineConfig([
  // ESLint recommended config
  { ...js.configs.recommended, name: 'e/js/recommended' },
  // Stylistic plugin
  plugins.stylistic,
  // Import X plugin
  plugins.importX,
  // E base recommended config
  ...configs.base.recommended,
  // Promise config
  ...promiseConfig,
  // Unicorn config
  ...unicornConfig,
]);
