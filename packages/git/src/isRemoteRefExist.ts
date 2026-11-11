import { execSync } from '@elinzy/core';

import type { GitExtendOptions } from './types';

/**
 * Check remote whether exist
 *
 * @returns {boolean} Returns `true` if `value` is exist, else `false`
 */
function isRemoteRefExist(options?: GitExtendOptions) {
  const value = options?.ref || 'main';
  try {
    execSync('git', ['show-ref', '--verify', '--quiet', `refs/heads/${value}`], options);
    return true;
  } catch {
    // Has no remote if command fails
    return false;
  }
}

export default isRemoteRefExist;
