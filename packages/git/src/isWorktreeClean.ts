import { execSync } from '@elinzy/core';

import type { GitOptions } from './types';

/**
 * Check worktree status
 *
 * throw new Error('Unclean working tree. Commit or stash changes first.')
 * @param options
 */
function isWorktreeClean(options?: GitOptions) {
  try {
    const { stdout } = execSync('git', ['status', '--porcelain'], options);
    return stdout === '';
  } catch {
    return false;
  }
}

export default isWorktreeClean;
