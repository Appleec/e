import { describe, it } from 'vitest';

import getCurrentBranch from './getCurrentBranch';

describe('git', () => {
  it('=> getCurrentBranch', () => {
    console.log('=>', getCurrentBranch({ logger: true }));
  });
});
