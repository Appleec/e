import { configs, plugins } from '@elinzy/eslint-config-extended';

import { defineConfig } from '../eslint-utils.js';

export const nodeConfig = defineConfig([
  // Node plugin
  plugins.node,
  // E Node recommended config
  ...configs.node.recommended,
  // Node rules
  {
    name: 'e/node/rules',
    rules: {
      'n/no-process-exit': 'off',
      'n/no-sync': 'off',
      'n/hashbang': 'off',
    },
  },
]);
