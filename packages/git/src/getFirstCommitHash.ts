import { execSync } from '@elinzy/core';

import type { GitExtendOptions } from './types';

/**
 * Get first commit hash(long)
 *
 * @example
 * const r = getFirstCommitHash()
 * // => '589a759bb602d03db64cacef24a472a4eef777bb'
 *
 * const r = getFirstCommitHash({ short: true })
 * // => 'eef777bb'
 * @param options
 */
function getFirstCommitHash(options?: GitExtendOptions) {
  const { stdout } = execSync(
    'git',
    [
      'rev-list',
      '--max-parents=0',
      ...(options?.short ? ['--abbrev-commit'] : []),
      ...(options?.ref ? [options.ref] : ['HEAD']),
    ],
    options,
  );

  return stdout?.toString().trim();
}

export default getFirstCommitHash;
