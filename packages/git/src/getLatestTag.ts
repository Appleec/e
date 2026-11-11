import { execSync } from '@elinzy/core';

import type { GitExtendOptions } from './types';

/**
 * Get last tag
 * Get the closest tag to HEAD on the current branch
 *
 * @param options
 * @example
 * const stdout = getLatestTag()
 * // => 'v0.1.1'
 */
function getLatestTag(options?: GitExtendOptions) {
  let tagString: string;

  if (options?.forEachRef) {
    const { stdout } = execSync(
      'git',
      [
        '-c',
        'versionsort.suffix=-',
        'for-each-ref',
        '--count=1',
        '--sort=-creatordate',
        '--format=%(refname:short)',
        `refs/tags/${options?.match || ''}`,
      ],
      options,
    );
    tagString = stdout;
  } else {
    const { stdout } = execSync(
      'git',
      [
        'describe',
        '--tags',
        '--abbrev=0',
        ...(options?.match ? [`--match=${options.match}`] : []),
        ...(options?.exclude ? [`--exclude=${options.exclude}`] : []),
      ],
      options,
    );
    tagString = stdout;
  }

  return tagString?.split('\n').at(0);
}

export default getLatestTag;
