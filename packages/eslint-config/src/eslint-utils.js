import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { helpers } from '@elinzy/eslint-config-extended';
import { includeIgnoreFile } from '@eslint/compat';

export const { getDevDepsList } = helpers;

const dirname = path.dirname(fileURLToPath(import.meta.url));

export const rootPath = path.resolve(dirname, '..', '..', '..');
export const gitIgnoreFile = includeIgnoreFile(path.resolve(rootPath, '.gitignore'));

export const getNoExtraneousDependenciesRule = (whitelist = []) => [
  'error',
  {
    devDependencies: getDevDepsList('typescript'),
    optionalDependencies: false,
    whitelist: [
      '@elinzy/eslint-config',
      '@elinzy/lint-staged-config',
      '@elinzy/prettier-config',
      ...whitelist,
    ],
  },
];

export { defineConfig, globalIgnores } from 'eslint/config';
