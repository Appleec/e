import c from 'ansis';
import { execa, execaSync, parseCommandString } from 'execa';

import type { Options, ResultPromise, SyncOptions, SyncResult } from 'execa';

// Generic exec/execSync wrappers mirroring execa v10's own `execa()`/`execaSync()`
// (template and options-binding forms omitted), plus two wrapper-specific
// options: `logger` and `dryRun`.

/* eslint-disable @typescript-eslint/no-empty-object-type -- `{}` is execa's own convention for "no options": its conditional result types instantiate their defaults against it (e.g. `stdout: string`) */

/** Options specific to these wrappers, stripped before reaching execa */
interface ExecExtras {
  /** Print the command before running it. @default false */
  logger?: boolean;
  /** Print the command but skip actual execution. @default false */
  dryRun?: boolean;
}

// execa v10 `Options`/`SyncOptions` are unions (TextOptions | BinaryOptions),
// so they cannot be extended by an interface — intersect instead
export type ExecOptions = Options & ExecExtras;
export type ExecSyncOptions = SyncOptions & ExecExtras;

// Official conditional style (see execa's own `Unless`): `undefined` in the
// return type comes only from `dryRun: true` — calls that don't opt in keep
// a plain result type with nothing extra to guard against
type DryRunOf<Opts> = Opts extends { dryRun: true } ? undefined : never;

// Same structure as the official `ExecaMethod`/`ExecaSyncMethod`: call shapes
// intersected on a const, not overload declarations. This keeps the whole
// method a nameable type, which is what the official binding form
// (`exec(options)`) builds on if it is ever needed.
type ExecMethod =
  // `exec('file', ['argument'], {})` array syntax
  (<Opts extends ExecOptions = {}>(
    file: string | URL,
    args?: readonly string[],
    options?: Opts,
  ) => ResultPromise<Opts> | DryRunOf<Opts>) &
    // `exec('file', {})` array syntax
    (<Opts extends ExecOptions = {}>(
      file: string | URL,
      options?: Opts,
    ) => ResultPromise<Opts> | DryRunOf<Opts>);

// Sync counterpart of `ExecMethod`, mirroring `ExecaSyncMethod`
type ExecSyncMethod =
  // `execSync('file', ['argument'], {})` array syntax
  (<Opts extends ExecSyncOptions = {}>(
    file: string | URL,
    args?: readonly string[],
    options?: Opts,
  ) => SyncResult<Opts> | DryRunOf<Opts>) &
    // `execSync('file', {})` array syntax
    (<Opts extends ExecSyncOptions = {}>(
      file: string | URL,
      options?: Opts,
    ) => SyncResult<Opts> | DryRunOf<Opts>);

/** Print the command when `logger` is on, or in `dryRun` mode */
function echoCommand(file: string | URL, args: readonly string[], extras: ExecExtras) {
  if (extras.logger || extras.dryRun) console.log(c.green(`> ${[file, ...args].join(' ')}`));
}

/**
 * Execute a command asynchronously.
 *
 * Call-site options flow into the result type: no options narrows `stdout` to
 * `string`, `{encoding: 'buffer'}` to `Uint8Array`, `{lines: true}` to
 * `string[]`, `{stdout: 'ignore'}` removes it — same precision as calling
 * `execa()` directly. `logger`/`dryRun` are wrapper-specific: `logger` prints
 * the command, `dryRun: true` skips execution and types the return as
 * `undefined`.
 *
 * @returns A `ResultPromise` that is both the subprocess and a `Promise` of its result.
 * @throws ExecaError
 *
 * @example
 * const { stdout } = await exec('node', ['--version']);
 * const { stdout: buf } = await exec('node', ['--version'], { encoding: 'buffer' }); // Uint8Array
 * const logged = exec('node', ['--version'], { logger: true });
 * await exec('node', ['--version'], { dryRun: true }); // undefined
 */
export const exec = execImpl as ExecMethod;

/**
 * Execute a command synchronously.
 *
 * Discouraged: holds the CPU and lacks streaming/cancellation. Same call
 * shapes and type inference as {@link exec}.
 *
 * @returns A `SyncResult`, or `undefined` with `{dryRun: true}`.
 * @throws ExecaSyncError
 *
 * @example
 * const { stdout } = execSync('node', ['--version']);
 * const dry = execSync('node', ['--version'], { dryRun: true }); // undefined
 */
export const execSync = execSyncImpl as ExecSyncMethod;

/**
 * Safely execute shell commands and return the cleaned string.
 * @returns The command outputs the result; if it fails, it returns null.
 */
export function safeExecSync<Opts extends ExecSyncOptions = {}>(
  file: string | URL,
  argsOrOptions?: readonly string[] | Opts,
  options?: Opts,
): string {
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-expect-error
  const r = execSync(file, argsOrOptions, {
    ...options,
    stdin: 'ignore',
    stdout: 'pipe',
    stderr: 'ignore',
    // It has been abandoned or removed
    // stdio: ['ignore', 'pipe', 'ignore'],
    // encoding: 'utf8', // Ensure that the returned value is a string.
    reject: false, // Even if the command encounters an error, it does not throw an exception, but instead returns the error message.
  }) as unknown as SyncResult<Opts>;
  // If the command fails to execute, result.failed will be true.
  if (r.failed || !r.stdout) {
    return '';
  }

  return r.stdout.toString().trim();
}

/**
 * Execute a command string asynchronously (split on unescaped spaces).
 *
 * execa v10 removed `execaCommand`: the string is parsed with
 * `parseCommandString` and forwarded to {@link exec}, inheriting its whole
 * behavior (`logger`/`dryRun`, validation, type inference). Not shell
 * syntax — quotes are literal; use `{shell: true}` for shell semantics.
 *
 * @returns Same as {@link exec}.
 * @throws ExecaError
 *
 * @example
 * const { stdout } = await execCommand('node --version');
 * const { stdout: buf } = await execCommand('node --version', { encoding: 'buffer' }); // Uint8Array
 * await execCommand('node --version', { dryRun: true }); // undefined
 */
export function execCommand<Opts extends ExecOptions = {}>(
  command: string,
  options?: Opts,
): ResultPromise<Opts> | DryRunOf<Opts> {
  const [file, ...args] = parseCommandString(command);
  return exec(file, args, options);
}

/**
 * Execute a command string synchronously.
 *
 * Same parsing and options as {@link execCommand}; same trade-offs as
 * {@link execSync}.
 *
 * @returns A `SyncResult`, or `undefined` with `{dryRun: true}`.
 * @throws ExecaSyncError
 *
 * @example
 * const { stdout } = execCommandSync('node --version');
 */
export function execCommandSync<Opts extends ExecSyncOptions = {}>(
  command: string,
  options?: Opts,
): SyncResult<Opts> | DryRunOf<Opts> {
  const [file, ...args] = parseCommandString(command);
  return execSync(file, args, options);
}

function execImpl<Opts extends ExecOptions = {}>(
  file: string | URL,
  argsOrOptions?: readonly string[] | Opts,
  options?: Opts,
): ResultPromise<Opts> | DryRunOf<Opts> {
  // Mirrors normalizeParameters: at most one options object
  if (!Array.isArray(argsOrOptions) && argsOrOptions != null && options !== undefined) {
    throw new TypeError(
      'Exec accepts at most one options object. Please merge the second and third arguments.',
    );
  }

  // normalizeParameters' first step, done early because the extras must be
  // consumed before spawn; ambiguous shapes are already rejected by ExecMethod
  const args = Array.isArray(argsOrOptions) ? argsOrOptions : undefined;
  const rawOptions = (Array.isArray(argsOrOptions) ? options : argsOrOptions) ?? {};
  const { logger, dryRun, ...execaOptions } = rawOptions as ExecOptions;

  echoCommand(file, args ?? [], { logger, dryRun });

  if (dryRun) return undefined as DryRunOf<Opts>;

  // extras stripped — execa's own validation still applies to the rest
  // (`as unknown as`: execa's MergeOptions<{}, Opts, Options> resolves to
  // Opts' shape at the call site, but stays deferred inside this generic)
  return execa(file, args, execaOptions) as unknown as ResultPromise<Opts>;
}

function execSyncImpl<Opts extends ExecSyncOptions = {}>(
  file: string | URL,
  argsOrOptions?: readonly string[] | Opts,
  options?: Opts,
): SyncResult<Opts> | DryRunOf<Opts> {
  // Mirrors normalizeParameters: at most one options object
  if (!Array.isArray(argsOrOptions) && argsOrOptions != null && options !== undefined) {
    throw new TypeError(
      'Exec accepts at most one options object. Please merge the second and third arguments.',
    );
  }

  const args = Array.isArray(argsOrOptions) ? argsOrOptions : undefined;
  const rawOptions = (Array.isArray(argsOrOptions) ? options : argsOrOptions) ?? {};
  const { logger, dryRun, ...execaOptions } = rawOptions as ExecSyncOptions;

  echoCommand(file, args ?? [], { logger, dryRun });

  if (dryRun) return undefined as DryRunOf<Opts>;

  return execaSync(file, args, execaOptions) as unknown as SyncResult<Opts>;
}
