import { execSync } from '@elinzy/core';

import type { GitOptions } from './types';

/**
 * Get current branch
 *
 * command:
 * `git branch --show-current` git>@2.22
 * `git rev-parse --abbrev-ref HEAD`
 * `git symbolic-ref --short HEAD`
 */
function getCurrentBranch(options?: GitOptions) {
  const { stdout } = execSync('git', ['branch', '--show-current'], options);

  if (!stdout) {
    const { stdout: stdoutExtend } = execSync(
      'git',
      ['rev-parse', '--abbrev-ref', 'HEAD'],
      options,
    );
    return stdoutExtend;
  }

  return stdout;
}

export default getCurrentBranch;
