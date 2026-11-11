import { execSync } from '@elinzy/core';

import type { GitExtendOptions } from './types';

/**
 * Get all tags list（local）
 *
 * @returns {Array} Returns an array of tags, sorted by creation date in ascending order.
 *
 * @example
 * const stdout = getTags()
 * // => ['v0.1.0']
 */
function getAllTagList(options?: GitExtendOptions) {
  const { stdout } = execSync('git', ['tag', '--sort=creatordate'], options);

  return stdout ? stdout.toString().trim().split(/\r?\n/) : [];
}

export default getAllTagList;
