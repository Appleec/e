import { describe, it } from 'vitest';

import isGitRepo from './isGitRepo';

describe('git', () => {
  it('=> isGitRepo', () => {
    console.log('=>', isGitRepo());
  });
});
