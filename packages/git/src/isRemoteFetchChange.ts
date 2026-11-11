import { execSync } from '@elinzy/core';

import type { GitOptions } from './types';

/**
 * Check remote whether unfetched changes
 *
 * throw new Error('Remote history differs. Please run `git fetch` and pull changes.')
 */
function isRemoteFetchChange(options?: GitOptions) {
  const { stdout } = execSync(
    'git',
    ['fetch', '--dry-run'],
    options,
  );

  // There are no unfetched changes if output is empty.
  return stdout === '';
}

export default isRemoteFetchChange;
