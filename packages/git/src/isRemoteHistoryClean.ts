import { execSync } from '@elinzy/core';

import type { GitOptions } from './types';

/**
 * Check remote history whether clean
 *
 * throw new Error('Remote history differs. Please pull changes.')
 * @returns {boolean} Returns `true` if `value` is exist, else `false`
 */
function isRemoteHistoryClean(options?: GitOptions) {
  const { stdout } = execSync(
    'git',
    ['rev-list', '--count', '--left-only', '@{u}...HEAD'],
    options,
  );

  // Remote history is clean if there are 0 revisions.
  return stdout === '0';
}

export default isRemoteHistoryClean;
