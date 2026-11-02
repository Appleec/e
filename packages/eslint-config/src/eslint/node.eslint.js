import { configs, plugins } from '@elinzy/eslint-config-extended';

import { defineConfig } from '../eslint-utils.js';

export const nodeConfig = defineConfig([
  plugins.node,
  ...configs.node.recommended,
  {
    name: 'e/node/rules',
    rules: {
      'n/no-process-exit': 'off',
      'n/no-sync': 'off',
      'n/hashbang': 'off',
    },
  },
]);
