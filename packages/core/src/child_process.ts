import c from 'ansis';
import { execa, execaSync, parseCommandString } from 'execa';

import type {
  Options as ExecaOptions,
  Result as ExecaResult,
  SyncOptions as ExecaSyncOptions,
  SyncResult as ExecaSyncResult,
} from 'execa';

// Types exec
// execa v10 Options is a union (TextOptions | BinaryOptions), so it cannot
// be extended by an interface — intersect instead
export type ExecOptions = ExecaOptions & {
  logger?: boolean;
  dryRun?: boolean;
  throwOnError?: boolean;
};

// Types execSync
export type ExecSyncOptions = ExecaSyncOptions & {
  logger?: boolean;
  dryRun?: boolean;
  throwOnError?: boolean;
};

// Per-call refined types: forwarding the call-site options into execa's
// generics makes stdout/stderr reflect what the caller actually requested
// (same call-site precision as calling execa directly — e.g. no options
// narrows stdout to `string`, `encoding: 'buffer'` to `Uint8Array`)
export type ExecResultOf<Opts extends ExecOptions> = ExecaResult<Opts>;
export type ExecSyncResultOf<Opts extends ExecSyncOptions> = ExecaSyncResult<Opts>;

// Wide (unrefined) result aliases — the `*Of` types instantiated with the
// full options type. Kept for backward compatibility.
export type ExecResult = ExecResultOf<ExecOptions>;
export type ExecSyncResult = ExecSyncResultOf<ExecSyncOptions>;

/**
 * Execute a command asynchronously
 * @param {string} cmd
 * @param {string[]} args
 * @param {import("execa").Options} [opts]
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- `{}` means "no execa-specific options", so execa's conditional types fall through to their defaults
export async function exec<Opts extends ExecOptions = {}>(
  cmd: string,
  args: string[],
  opts?: Opts,
): Promise<ExecResultOf<Opts> | undefined> {
  // Define default
  const merged = {
    throwOnError: true,
    ...opts,
  };

  // (Array.isArray(args) ? args.join(' ') : args) ?? ''
  if (merged.logger || merged.dryRun) console.log(c.green(`> ${[cmd, ...args].join(' ')}`));

  if (merged.dryRun) return void 0;

  try {
    // `as unknown as`: execa's MergeOptions<{}, Opts, Options> resolves to
    // Opts' shape at the call site, but stays deferred here for TS
    return (await execa(cmd, args, opts ?? {})) as unknown as ExecResultOf<Opts>;
  } catch (error) {
    if (merged.throwOnError)
      throw new Error(
        c.red(
          `Running ${c.bold([cmd, ...args].join(' '))} in ${c.underline(merged.cwd || error.cwd || process.cwd())}:`,
        ) + (error.stderr || error.stack || error.message),
      );
    return void 0;
  }
}

/**
 * Execute a command synchronously
 * @param {string} cmd
 * @param {string[]} args
 * @param {import("execa").SyncOptions} [opts]
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- `{}` means "no execa-specific options", so execa's conditional types fall through to their defaults
export function execSync<Opts extends ExecSyncOptions = {}>(
  cmd: string,
  args: string[],
  opts?: Opts,
): ExecSyncResultOf<Opts> | undefined {
  // Define default
  const merged = {
    throwOnError: true,
    ...opts,
  };

  if (merged.logger || merged.dryRun) console.log(c.green(`> ${[cmd, ...args].join(' ')}`));

  if (merged.dryRun) return void 0;

  try {
    return execaSync(cmd, args, opts ?? {}) as unknown as ExecSyncResultOf<Opts>;
  } catch (error) {
    if (merged.throwOnError) {
      throw new Error(
        c.red(
          `Running ${c.bold([cmd, ...args].join(' '))} in ${c.underline(merged.cwd || error.cwd || process.cwd())}:`,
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
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- `{}` means "no execa-specific options", so execa's conditional types fall through to their defaults
export async function execCommand<Opts extends ExecOptions = {}>(
  cmd: string,
  opts?: Opts,
): Promise<ExecResultOf<Opts> | undefined> {
  // Define default
  const merged = {
    throwOnError: true,
    ...opts,
  };

  if (merged.logger || merged.dryRun) console.log(c.green(`> ${[cmd].join(' ')}`));

  if (merged.dryRun) return void 0;

  // execa v10 removed execaCommand: parse the command string ourselves
  const [file, ...args] = parseCommandString(cmd);

  try {
    // `as unknown as`: execa's MergeOptions<{}, Opts, Options> resolves to
    // Opts' shape at the call site, but stays deferred here for TS
    return (await execa(file, args, opts ?? {})) as unknown as ExecResultOf<Opts>;
  } catch (error) {
    if (merged.throwOnError)
      throw new Error(
        c.red(
          `Running ${c.bold([cmd].join(' '))} in ${c.underline(merged.cwd || error.cwd || process.cwd())}:`,
        ) + (error.stderr || error.stack || error.message),
      );
    return void 0;
  }
}

/**
 * Execute a command synchronously (string)
 * @param cmd
 * @param opts
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- `{}` means "no execa-specific options", so execa's conditional types fall through to their defaults
export function execCommandSync<Opts extends ExecSyncOptions = {}>(
  cmd: string,
  opts?: Opts,
): ExecSyncResultOf<Opts> | undefined {
  // Define default
  const merged = {
    throwOnError: true,
    ...opts,
  };

  if (merged.logger || merged.dryRun) console.log(c.green(`> ${[cmd].join(' ')}`));

  if (merged.dryRun) return void 0;

  try {
    // execa v10 removed execaCommandSync: parse the command string ourselves
    const [file, ...args] = parseCommandString(cmd);
    return execaSync(file, args, opts ?? {}) as unknown as ExecSyncResultOf<Opts>;
  } catch (error) {
    if (merged.throwOnError)
      throw new Error(
        c.red(
          `Running ${c.bold([cmd].join(' '))} in ${c.underline(merged.cwd || error.cwd || process.cwd())}:`,
        ) + (error.stderr || error.stack || error.message),
      );
    return void 0;
  }
}
