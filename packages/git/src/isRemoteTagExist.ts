import { execSync } from '@elinzy/core';

import type { GitExtendOptions } from './types';

/**
 * Check tag whether exist on remote
 *
 * other run:
 * `git ls-remote --tags origin --list v0.1.1`
 *
 * @param value
 * @param options
 */
function isRemoteTagExist(value = '', options?: GitExtendOptions) {
  try {
    if (options?.lsRemote) {
      // Default: origin
      execSync('git', ['ls-remote', '--tags', 'origin', '--list', value], options);
    } else {
      execSync('git', ['rev-parse', '--verify', '--quiet', `refs/tags/${value}`], options);
    }
    return true;
  } catch {
    // Command fails with code 1 and no output if the tag does not exist, even though `--quiet` is provided
    // https://github.com/sindresorhus/np/pull/73#discussion_r72385685
    return false;
  }
}

export default isRemoteTagExist;
