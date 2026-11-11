import { describe, it } from 'vitest';

import getLatestTag from './getLatestTag';

describe('git', () => {
  it('=> getLatestTag', () => {
    console.log('=>', getLatestTag({ logger: true }));
    console.log(
      '=>',
      getLatestTag({
        logger: true,
        forEachRef: true,
      }),
    );
  });
});
