import { describe, it } from 'vitest';

import { exec } from './child_process';

describe('core', () => {
  it('=>child_process', async () => {
    // git symbolic-ref --short HEAD
    const result = await exec('ls', ['-l'], { dryRun: false, logger: true });

    console.log('=>', result?.stdout);
  });
});
