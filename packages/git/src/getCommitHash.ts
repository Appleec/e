import { execSync } from '@elinzy/core';

import type { GitExtendOptions } from './types';

/**
 * Get last commit ID in current branch (refs)
 *
 * @example
 * const r = getCommitHash()
 * // => '589a759bb602d03db64cacef24a472a4eef777bb'
 *
 * const r = getCommitHash({ short: true })
 * // => 'eef777bb'
 * @param options
 */
function getCommitHash(options?: GitExtendOptions) {

  const { stdout } = execSync(
    'git',
    [
      'rev-parse',
      ...(options?.short ? ['--short'] : []),
      ...(options?.ref ? [options.ref] : ['HEAD']),
    ],
    options,
  );

  return stdout?.toString().trim();
}

export default getCommitHash;
