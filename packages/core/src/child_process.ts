import c from 'ansis';
import { execa, execaSync, parseCommandString } from 'execa';

import type {
  Options as ExecaOptions,
  Result as ExecaResult,
  ResultPromise as ExecaResultPromise,
  SyncOptions as ExecaSyncOptions,
  SyncResult as ExecaSyncResult,
} from 'execa';

// Types exec
// execa v10 Options is a union (TextOptions | BinaryOptions), so it cannot
// be extended by an interface — intersect instead
export type ExecOptions = ExecaOptions & {
  abbrev?: boolean;
  logger?: boolean;
  dryRun?: boolean;
  throwOnError?: boolean;
};

// Types execSync
export type ExecSyncOptions = ExecaSyncOptions & {
  abbrev?: boolean;
  logger?: boolean;
  dryRun?: boolean;
  throwOnError?: boolean;
};

// Types returns
export type ExecResult = ExecaResult;
export type ExecSyncResult = ExecaSyncResult;
export type ExecResultPromise = ExecaResultPromise;

/**
 * Execute a command asynchronously
 * @param {string} cmd
 * @param {string[]} args
 * @param {import("execa").Options} [opts]
 */
export async function exec(cmd: string, args: string[], opts?: ExecOptions): Promise<any> {
  // Define default
  // eslint-disable-next-line no-param-reassign
  opts = {
    throwOnError: true,
    ...opts,
  };

  // (Array.isArray(args) ? args.join(' ') : args) ?? ''
  if (opts.logger || opts.dryRun) console.log(c.green(`> ${[cmd, ...args].join(' ')}`));

  if (opts.dryRun) return void 0;

  return execa(cmd, args, opts)
    .then((spawned) => (opts.abbrev ? spawned.stdout : spawned))
    .catch(async (error) => {
      if (opts.throwOnError)
        throw new Error(
          c.red(
            `Running ${c.bold([cmd, ...args].join(' '))} in ${c.underline(opts.cwd || error.cwd || process.cwd())}:`,
          ) + (error.stderr || error.stack || error.message),
        );
      return void 0;
    });
}

/**
 * Execute a command synchronously
 * @param {string} cmd
 * @param {string[]} args
 * @param {import("execa").SyncOptions} [opts]
 */
export function execSync(
  cmd: string,
  args: string[],
  opts?: ExecSyncOptions,
): ExecSyncResult | ExecSyncResult['stdout'] | undefined {
  // Define default
  // eslint-disable-next-line no-param-reassign
  opts = {
    throwOnError: true,
    ...opts,
  };

  if (opts.logger || opts.dryRun) console.log(c.green(`> ${[cmd, ...args].join(' ')}`));

  if (opts.dryRun) return void 0;

  try {
    const spawned = execaSync(cmd, args, opts);

    return opts.abbrev ? spawned.stdout : spawned;
  } catch (error) {
    if (opts?.throwOnError) {
      throw new Error(
        c.red(
          `Running ${c.bold([cmd, ...args].join(' '))} in ${c.underline(opts.cwd || error.cwd || process.cwd())}:`,
        ) + (error.stderr || error.stack || error.message),
      );
    }

    return void 0;
  }
}

/**
 * Execute a command asynchronously (string)
 * @param cmd
 * @param opts
 */
export async function execCommand(
  cmd: string,
  opts?: ExecOptions,
): Promise<ExecResult | ExecResult['stdout'] | undefined> {
  // Define default
  // eslint-disable-next-line no-param-reassign
  opts = {
    throwOnError: true,
    ...opts,
  };

  if (opts.logger || opts.dryRun) console.log(c.green(`> ${[cmd].join(' ')}`));

  if (opts.dryRun) return void 0;

  // execa v10 removed execaCommand: parse the command string ourselves
  const [file, ...args] = parseCommandString(cmd);

  return execa(file, args, opts)
    .then((spawned) => (opts.abbrev ? spawned.stdout : spawned))
    .catch(async (error) => {
      if (opts.throwOnError)
        throw new Error(
          c.red(
            `Running ${c.bold([cmd].join(' '))} in ${c.underline(opts.cwd || error.cwd || process.cwd())}:`,
          ) + (error.stderr || error.stack || error.message),
        );
      return void 0;
    });
}

/**
 * Execute a command synchronously (string)
 * @param cmd
 * @param opts
 */
export function execCommandSync(
  cmd: string,
  opts?: ExecSyncOptions,
): ExecSyncResult | ExecSyncResult['stdout'] | undefined {
  // Define default
  // eslint-disable-next-line no-param-reassign
  opts = {
    throwOnError: true,
    ...opts,
  };

  if (opts.logger || opts.dryRun) console.log(c.green(`> ${[cmd].join(' ')}`));

  if (opts.dryRun) return void 0;

  try {
    // execa v10 removed execaCommandSync: parse the command string ourselves
    const [file, ...args] = parseCommandString(cmd);
    const spawned = execaSync(file, args, opts);

    return opts.abbrev ? spawned.stdout : spawned;
  } catch (error) {
    if (opts.throwOnError)
      throw new Error(
        c.red(
          `Running ${c.bold([cmd].join(' '))} in ${c.underline(opts.cwd || error.cwd || process.cwd())}:`,
        ) + (error.stderr || error.stack || error.message),
      );
    return void 0;
  }
}
