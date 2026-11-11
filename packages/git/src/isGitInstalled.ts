import getGitVersion from './getGitVersion';

import type { GitOptions } from './types';

/**
 * Check whether Git client is installed and available in PATH
 */
function isGitInstalled(options?: GitOptions) {
  return !!getGitVersion(options);
}

export default isGitInstalled;
