import { execSync } from '@elinzy/core';

import type { GitOptions } from './types';

/**
 * Get Default branch
 * [] git remote show origin => HEAD branch: main
 * [] git config --get init.defaultBranch => <main|master>
 * @param value
 * @param options
 */
function getConfigDefaultBranch(value = 'origin', options?: GitOptions) {
  const { stdout } = execSync('git', ['config', '--get', value], options);
  return stdout;
}

export default getConfigDefaultBranch;
