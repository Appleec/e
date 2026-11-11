import { execSync } from '@elinzy/core';

import type { GitOptions } from './types';

/**
 * Get remote origin url
 * git config --get remote.origin.url
 * @param value
 * @param options
 */
function getConfigRemoteUrl(value = 'origin', options?: GitOptions) {
  const { stdout } = execSync('git', ['config', '--get', `remote.${value}.url`], options);
  return stdout;
}

export default getConfigRemoteUrl;
