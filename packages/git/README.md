# @elinzy/git

Git operations wrapper for the `e` CLI: repo inspection, branches, tags, commits and changed files, built on [`@elinzy/core`](https://github.com/Appleec/e/tree/main/packages/core).

## Requirements

A `git` binary must be installed and available in `PATH`. All functions shell out to `git`, so they fail (or return fallback values) without it. Pre-check with `isGitInstalled()` when targeting environments where Git may be missing.

## Install

```shell
npm install @elinzy/git
```

## Usage

- ESM

```js
import {
  isGitInstalled,
  getGitVersion,
  getCurrentBranch,
  getLatestTag,
  getFileChanged,
} from '@elinzy/git';

if (!isGitInstalled()) {
  throw new Error('Git is required. Install it from https://git-scm.com/downloads');
}

getGitVersion(); // => '2.39.2'
getCurrentBranch(); // => 'main'
getLatestTag(); // => 'v0.1.1'
getFileChanged(); // => ['packages/git/src/index.ts', ...]
```

- CJS

```js
const { isGitRepo, getRepoRoot } = require('@elinzy/git');

if (isGitRepo()) {
  console.log(getRepoRoot()); // => '/path/to/repo'
}
```

## Options

Most functions accept an options object:

```ts
interface GitOptions {
  cwd?: string; // working directory for the git call
  logger?: boolean; // print the executed command
}
```

Some add `{ remote, ref, short, match, exclude, forEachRef, lsRemote, from, to }` — documented per function below.

## API

### Client

#### isGitInstalled()

Returns `true` if the `git` binary is available in `PATH`. Safe to call anywhere — never throws.

#### getGitVersion()

Returns the Git client version as a string (`'2.39.2'`), or `undefined` when Git is not installed.

### Repo

#### isGitRepo(opts?)

Returns `true` if the current working directory is inside a Git repository.

#### getRepoRoot(opts?)

Returns the absolute path of the repository root.

#### isHeadDetached(opts?)

Returns `true` if `HEAD` is detached.

#### isRemoteExist(opts?)

Returns `true` if the current branch has an upstream configured (`@{u}` resolves).

#### isRemoteFetchChange(opts?)

Runs `git fetch --dry-run` and returns `true` when the remote has **no** unfetched changes (empty output). `false` means there is something to fetch.

#### isRemoteHistoryClean(opts?)

Returns `true` when the upstream has no commits the local branch is missing (`rev-list --count --left-only @{u}...HEAD` is `0`), i.e. nothing to pull.

#### isRemoteTagExist(value, opts?)

Returns `true` if the tag exists. By default checks the local `refs/tags/<value>`; pass `{ lsRemote: true }` to query the remote (`git ls-remote --tags origin --list <value>`).

#### isRemoteRefExist(opts?)

Returns `true` if the branch ref exists (`show-ref --verify refs/heads/<ref>`); `ref` defaults to `'main'`.

### Tag

#### getLatestTag(opts?)

Returns the tag closest to `HEAD` (`git describe --tags --abbrev=0`), or `undefined` when there is none. Pass `{ forEachRef: true }` to select the most recently created tag instead (`for-each-ref --sort=-creatordate`); `match`/`exclude` filter both modes.

#### getAllTagList(opts?)

Returns all local tags, sorted by creation date in ascending order.

#### getCurrentTag(opts?)

Returns the tags pointing at `HEAD` as an array.

### Branch

#### getCurrentBranch(opts?)

Returns the current branch name (`git branch --show-current`, falling back to `rev-parse --abbrev-ref HEAD`).

#### getDefaultBranch(opts?)

Returns the default branch of a remote, resolved in order: local `remote/HEAD` cache → `init.defaultBranch` config → `git remote show <remote>` (also calibrates the local remote HEAD pointer) → `'main'` fallback. `remote` defaults to `'origin'`.

### Commit

#### getCommitHash(opts?)

Returns a commit hash. `{ ref }` selects the ref (default `HEAD`), `{ short: true }` returns the abbreviated form.

#### getFirstCommitHash(opts?)

Returns the hash of the first commit (`rev-list --max-parents=0`). Supports `{ ref }` and `{ short: true }`.

### Changed

#### getFileChanged(opts?)

Returns locally modified and untracked files as an array (`ls-files --exclude-standard --modified --others`).

#### getFileChangedSinceRef(opts?)

Returns files added since a ref (`diff --name-only --diff-filter=A <ref>`), newline-separated; `ref` defaults to `HEAD`.

### Log

#### getLog(opts?)

Returns commit log entries formatted as `shortHash|subject|authorName|authorEmail|authorDate|body`. `{ from }` / `{ to }` bound the range (`from...to`, `to` defaults to `HEAD`); without `from`, logs from `to`.

### Config

#### getConfigRemoteUrl(value?, opts?)

Returns the URL of a remote from config (`remote.<value>.url`); `value` defaults to `'origin'`.

#### getConfigBranchRemote(value?, opts?)

Returns the remote a branch tracks (`branch.<value>.remote`); `value` defaults to `'master'`.

#### getConfigDefaultBranch(value?, opts?)

Returns the raw value of a config key (`git config --get <value>`); `value` defaults to `'origin'`.

### Status

#### isWorktreeClean(opts?)

Returns `true` if the working tree has no uncommitted changes (`status --porcelain` is empty).

## License

[MIT](https://github.com/Appleec/e/blob/main/packages/git/LICENSE)

## Related

- [`@elinzy/core`](https://github.com/Appleec/e/tree/main/packages/core) — process execution this package builds on
- [`@elinzy/logger`](https://github.com/Appleec/e/tree/main/packages/logger) — styled terminal logging
- [`e`](https://github.com/Appleec/e) — the monorepo root
