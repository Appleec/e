import { execSync } from '@elinzy/core';

import type { GitOptions } from './types';

/**
 * Get remote by branch
 * @param value
 * @param options
 */
function getConfigBranchRemote(value = 'master', options?: GitOptions) {
  const { stdout } = execSync('git', ['config', '--get', `branch.${value}.remote`], options);
  return stdout;
}

export default getConfigBranchRemote;
