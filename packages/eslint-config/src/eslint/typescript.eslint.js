import { configs, plugins, rules } from '@elinzy/eslint-config-extended';

import { defineConfig } from '../eslint-utils.js';

export const tsConfig = defineConfig([
  // TypeScript ESLint plugin
  plugins.typescriptEslint,
  // E base TypeScript config
  ...configs.base.typescript,
  // Strict TypeScript rules
  rules.typescript.typescriptEslintStrict,
]);
