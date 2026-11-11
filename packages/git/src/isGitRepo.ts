import { execSync } from '@elinzy/core';

import type { GitOptions } from './types';

/**
 * Check current repo whether git-dir
 * print `.git` dir
 * @param options
 */
function isGitRepo(options?: GitOptions) {
  try {
    // Return `.git`
    const { stdout } = execSync('git', ['rev-parse', '--git-dir'], options);
    return !!stdout;
  } catch {
    return false;
  }
}

export default isGitRepo;
