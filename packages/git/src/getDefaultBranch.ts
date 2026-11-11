import { safeExecSync } from '@elinzy/core';

import type { GitExtendOptions } from './types';

/**
 * Get the default branch of a remote, with fallbacks
 *
 * Resolution order:
 * 1. Local cache: `git rev-parse --abbrev-ref <remote>/HEAD`
 * 2. Global config: `git config --get init.defaultBranch`
 * 3. Online query: `git remote show <remote>` (HEAD branch),
 *    then calibrate the local remote HEAD pointer
 * 4. Fallback: `'main'`
 *
 * @example
 * const branch = getDefaultBranch()
 * // => 'main'
 */
function getDefaultBranch(options?: GitExtendOptions) {
  const value = options?.remote || 'origin';

  // Try to quickly retrieve from local cache
  const localRemoteHead = safeExecSync(
    'git',
    ['rev-parse', '--abbrev-ref', `${value}/HEAD`],
    options,
  );
  if (
    localRemoteHead &&
    localRemoteHead !== `${value}/HEAD` &&
    localRemoteHead.startsWith(`${value}/`)
  ) {
    return localRemoteHead.replace(`${value}/`, '');
  }

  // Extreme bottom line
  const globalDefault = safeExecSync('git', ['config', '--get', 'init.defaultBranch'], options);
  if (globalDefault) {
    return globalDefault;
  }

  // Real-time online query upon failure
  const remoteShowOutput = safeExecSync('git', ['remote', 'show', value], options);
  if (remoteShowOutput) {
    const match = remoteShowOutput.match(/HEAD branch:\s*([^\s]+)/);
    if (match?.[1]) {
      // Attempt to automatically calibrate the local remote HEAD pointer
      safeExecSync('git', ['remote', 'set-head', value, '--auto'], options);
      return match[1];
    }
  }

  return 'main';
}

export default getDefaultBranch;
