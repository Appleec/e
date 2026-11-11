import { execSync } from '@elinzy/core';

import type { GitOptions } from './types';

/**
 * Check remote whether exist
 *
 * @returns {boolean} Returns `true` if `value` is exist, else `false`
 */
function isRemoteExist(options?: GitOptions) {
  try {
    execSync('git', ['rev-parse', '@{u}'], options);
    return true;
  } catch {
    // Has no remote if command fails
    return false;
  }
}

export default isRemoteExist;
