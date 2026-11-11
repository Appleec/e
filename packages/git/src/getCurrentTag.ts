import { execSync } from '@elinzy/core';

import type { GitOptions } from './types';

/**
 * Get current(HEAD) tag
 */
function getCurrentTag(options?: GitOptions) {
  const { stdout } = execSync('git', ['tag', '--points-at', 'HEAD'], options);
  return stdout ? stdout.toString().trim().split(/\r?\n/) : '';
}

export default getCurrentTag;
