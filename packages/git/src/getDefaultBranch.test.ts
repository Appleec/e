import { describe, it } from 'vitest';

import getDefaultBranch from './getDefaultBranch';

describe('git', () => {
  it('=> getDefaultBranch', () => {
    console.log('=>', getDefaultBranch({ logger: true }));
  });
});
