import { execSync } from '@elinzy/core';

import type { GitExtendOptions } from './types';

const GIT_LOG_FORMAT = '%h|%s|%an|%ae|%ad|%b[GIT_LOG_COMMIT_END]';

/**
 * The format of git log
 *
 * commit_short_hash | subject | author_name | author_email | author_date | body
 *
 * @see {@link https://git-scm.com/docs/pretty-formats | documentation} for details.
 *
 * Note: Make sure that `body` is in last position, as `\n` or `|` in body may breaks subsequent processing.
 *
 * @example stdout
 *
 * ```bash
 * $ git log --format="%h|%s|%an|%ae|%ad|%b[GIT_LOG_COMMIT_END]"
 * 9cfa09f|feat(scope): commit message|author1|author1@example.com|Thu Jan 23 17:42:15 2025 +0800|breaking changes: this is a breaking change
 * Co-authored-by: author2 <test@example.com>[GIT_LOG_COMMIT_END]
 * 0000001|feat(scope): commit message2|author1|author1@example.com|Thu Jan 23 17:42:15 2025 +0800|[GIT_LOG_COMMIT_END]
 * (END)
 * ```
 */
function getLog(options?: GitExtendOptions) {
  const from = options?.from;
  const to = options?.to || 'HEAD';
  const { stdout } = execSync(
    'git',
    ['--no-pager', 'log', ...(from ? [`${from}...${to}`] : [to]), `--pretty=${GIT_LOG_FORMAT}`],
    options,
  );

  return stdout?.toString().split('[GIT_LOG_COMMIT_END]\n').filter(Boolean);
}

export default getLog;
