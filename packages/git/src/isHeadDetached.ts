import { execSync } from '@elinzy/core';

import type { GitOptions } from './types';

/**
 * Check whether HEAD is detached
 *
 * The command fails with exit code 1 when HEAD is detached.
 */
function isHeadDetached(options?: GitOptions) {
  try {
    execSync('git', ['symbolic-ref', '--quiet', 'HEAD'], options);
    // Attached: the symbolic ref resolved
    return false;
  } catch {
    return true;
  }
}

export default isHeadDetached;
