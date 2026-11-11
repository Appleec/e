import { execSync } from '@elinzy/core';

import type { GitOptions } from './types';

/**
 * Get Git client version
 *
 * Returns `undefined` if Git is not installed or not available in PATH.
 *
 * @example
 * const version = getGitVersion()
 * // => '2.39.2'
 */
function getGitVersion(options?: GitOptions) {
  // `reject: false` keeps this a safe probe: missing Git resolves to a failed result
  const r = execSync('git', ['version'], { ...options, reject: false });
  if (!r || r.failed) return;

  const match = /git version (?<version>\d+\.\d+\.\d+)/.exec(r.stdout);
  return match?.groups?.version;
}

export default getGitVersion;
