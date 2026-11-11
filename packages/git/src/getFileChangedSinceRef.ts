import { execSync } from '@elinzy/core';

import type { GitExtendOptions } from './types';

/**
 * Get files added since a ref (or HEAD)
 *
 * `git diff --name-only --diff-filter=A <ref>`
 *
 * @example
 * const files = getFileChangedSinceRef()
 * // => 'packages/git/src/index.ts'
 * @param options
 */
function getFileChangedSinceRef(options?: GitExtendOptions) {
  const { stdout } = execSync(
    'git',
    ['diff', '--name-only', '--diff-filter=A', ...(options?.ref ? [options.ref] : ['HEAD'])],
    options,
  );

  return stdout?.toString().trim();
}

export default getFileChangedSinceRef;
