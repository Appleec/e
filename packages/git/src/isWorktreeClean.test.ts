import { describe, it } from 'vitest';

import isWorktreeClean from './isWorktreeClean';

describe('git', () => {
  it('=> isWorktreeClean', () => {
    console.log('=>', isWorktreeClean());
  });
});
