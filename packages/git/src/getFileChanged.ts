import { execSync } from '@elinzy/core';

import type { GitOptions } from './types';

/**
 * Get file change in local
 */
function getFileChanged(options?: GitOptions) {
  const { stdout } = execSync(
    'git',
    ['ls-files', '--exclude-standard', '--modified', '--others'],
    options,
  );
  return stdout?.toString().trim().split(/\r?\n/);
}

export default getFileChanged;
