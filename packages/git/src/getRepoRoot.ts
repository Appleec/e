import { execSync } from '@elinzy/core';

import type { GitOptions } from './types';

/**
 * Get top-level for GitRepoRoot
 *
 * @returns {string} Returns GitRepoRoot
 * @example
 * const stdout = getRepoRoot()
 * // => '/<repo_root>'
 */
function getRepoRoot(options?: GitOptions) {
  const { stdout } = execSync('git', ['rev-parse', '--show-toplevel'], options);

  return stdout ? stdout.trim().replaceAll(/[\n\r]/g, '') : '';
}

export default getRepoRoot;
