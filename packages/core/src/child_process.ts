import c from 'ansis';
import { execa, execaSync, parseCommandString } from 'execa';

import type {
  Options as ExecaOptions,
  Result as ExecaResult,
  SyncOptions as ExecaSyncOptions,
  SyncResult as ExecaSyncResult,
} from 'execa';

// Options shared by all exec helpers in this module
interface ExecExtras {
  logger?: boolean;
  dryRun?: boolean;
}

// execa v10 Options is a union (TextOptions | BinaryOptions), so it cannot
// be extended by an interface — intersect instead
export type ExecOptions = ExecaOptions & ExecExtras;
export type ExecSyncOptions = ExecaSyncOptions & ExecExtras;

// Per-call refined types: forwarding the call-site options into execa's
// generics makes stdout/stderr reflect what the caller actually requested
// (same call-site precision as calling execa directly — e.g. no options
// narrows stdout to `string`, `encoding: 'buffer'` to `Uint8Array`)
export type ExecResultOf<Opts extends ExecOptions> = ExecaResult<Opts>;
export type ExecSyncResultOf<Opts extends ExecSyncOptions> = ExecaSyncResult<Opts>;

// `undefined` in exec returns comes only from `dryRun: true` — calls that
// don't opt in get a plain result type with no undefined to guard against
export type ExecDryRunOf<Opts extends { dryRun?: boolean }> = Opts extends { dryRun: true }
  ? undefined
  : never;

// Wide (unrefined) result aliases — the `*Of` types instantiated with the
// full options type. Kept for backward compatibility.
export type ExecResult = ExecResultOf<ExecOptions>;
export type ExecSyncResult = ExecSyncResultOf<ExecSyncOptions>;

/** Print the command when `logger` is on, or always in `dryRun` mode */
function echoCommand(cmd: string, args: readonly string[], opts?: ExecExtras) {
  if (opts?.logger || opts?.dryRun) console.log(c.green(`> ${[cmd, ...args].join(' ')}`));
}

/**
 * Execute a command asynchronously
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- `{}` means "no execa-specific options", so execa's conditional types fall through to their defaults
export async function exec<Opts extends ExecOptions = {}>(
  cmd: string,
  args: string[],
  opts?: Opts,
): Promise<ExecResultOf<Opts> | ExecDryRunOf<Opts>> {
  echoCommand(cmd, args, opts);

  if (opts?.dryRun) return undefined as ExecDryRunOf<Opts>;

  // `as unknown as`: execa's MergeOptions<{}, Opts, Options> resolves to
  // Opts' shape at the call site, but stays deferred here for TS
  return execa(cmd, args, opts) as unknown as Promise<ExecResultOf<Opts>>;
}

/**
 * Execute a command synchronously
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- `{}` means "no execa-specific options", so execa's conditional types fall through to their defaults
export function execSync<Opts extends ExecSyncOptions = {}>(
  cmd: string,
  args: string[],
  opts?: Opts,
): ExecSyncResultOf<Opts> | ExecDryRunOf<Opts> {
  echoCommand(cmd, args, opts);

  if (opts?.dryRun) return undefined as ExecDryRunOf<Opts>;

  return execaSync(cmd, args, opts) as unknown as ExecSyncResultOf<Opts>;
}

/**
 * Execute a command string asynchronously (split on unescaped spaces)
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- `{}` means "no execa-specific options", so execa's conditional types fall through to their defaults
export async function execCommand<Opts extends ExecOptions = {}>(
  cmd: string,
  opts?: Opts,
): Promise<ExecResultOf<Opts> | ExecDryRunOf<Opts>> {
  echoCommand(cmd, [], opts);

  if (opts?.dryRun) return undefined as ExecDryRunOf<Opts>;

  // execa v10 removed execaCommand: parse the command string ourselves
  const [file, ...args] = parseCommandString(cmd);

  // `as unknown as`: execa's MergeOptions<{}, Opts, Options> resolves to
  // Opts' shape at the call site, but stays deferred here for TS
  return execa(file, args, opts) as unknown as Promise<ExecResultOf<Opts>>;
}

/**
 * Execute a command string synchronously (split on unescaped spaces)
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- `{}` means "no execa-specific options", so execa's conditional types fall through to their defaults
export function execCommandSync<Opts extends ExecSyncOptions = {}>(
  cmd: string,
  opts?: Opts,
): ExecSyncResultOf<Opts> | ExecDryRunOf<Opts> {
  echoCommand(cmd, [], opts);

  if (opts?.dryRun) return undefined as ExecDryRunOf<Opts>;

  // execa v10 removed execaCommandSync: parse the command string ourselves
  const [file, ...args] = parseCommandString(cmd);
  return execaSync(file, args, opts) as unknown as ExecSyncResultOf<Opts>;
}
