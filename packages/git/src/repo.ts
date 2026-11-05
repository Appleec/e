/**
 * Git root(repo)
 */
import { execSync } from '@elinzy/core';

/**
 * Get Git client version
 *
 * Returns `undefined` if Git is not installed or not available in PATH.
 */
export function getGitVersion() {
  // `reject: false` keeps this a safe probe: missing Git resolves to a failed result
  const r = execSync('git', ['version'], { reject: false });
  if (!r || r.failed) return;
  const match = /git version (?<version>\d+\.\d+\.\d+)/.exec(r.stdout);
  return match && match.groups && match.groups.version;
}

/**
 * Check whether Git client is installed and available in PATH
 */
export function isGitInstalled() {
  return !!getGitVersion();
}

/**
 * Check The head whether detached
 * Command will fail with code 1 if the HEAD is detached.
 */
export function isDetachedWithHead() {
  try {
    execSync('git', ['symbolic-ref', '--quiet', 'HEAD']);

    return false;
  } catch (e) {
      return true;
  }
}

/**
 * Check remote whether unfetched changes
 *
 * throw new Error('Remote history differs. Please run `git fetch` and pull changes.')
 */
export function isChangedWithFetchRemote() {
  const r = execSync('git', ['fetch', '--dry-run']);

  // There are no unfetched changes if output is empty.
  return r?.stdout === '';
}

/**
 * Check worktree whether clean
 *
 * throw new Error('Unclean working tree. Commit or stash changes first.')
 */
export function isCleanWithWorkingTree() {
  try {
    const r = execSync('git', ['status', '--porcelain']);

    return r?.stdout === '';
  } catch (e) {
    return false;
  }
}

/**
 * Check remote history whether clean
 *
 * throw new Error('Remote history differs. Please pull changes.')
 * @returns {boolean} Returns `true` if `value` is exist, else `false`
 */
export function isCleanWithRemoteHistory() {
  const r = execSync('git', ['rev-list', '--count', '--left-only', '@{u}...HEAD']);

  // Remote history is clean if there are 0 revisions.
  return r?.stdout === '0';
}

/**
 * Check remote whether exist
 *
 * @returns {boolean} Returns `true` if `value` is exist, else `false`
 */
export function isExistRemote() {
  try {
    execSync('git', ['rev-parse', '@{u}']);
    return true;
  } catch (e) {
    // Has no remote if command fails
    return false;
  }
}

/**
 * Check current repo whether git-dir
 */
export function isGitRepo() {
  try {
    // Return `.git`
    execSync('git', ['rev-parse', '--git-dir']);
    return true;
  } catch {
    return false;
  }
}

/**
 * Get top-level for GitRepoRoot
 *
 * @returns {string} Returns GitRepoRoot
 * @example
 * const stdout = getRepoRoot()
 * // => '/<repo_root>'
 */
export function getRepoRoot(
    opts?: { cwd?: string, cmd?: string },
) {
  const r = execSync('git', ['rev-parse', '--show-toplevel'], { ...opts });

  return (
    r?.stdout
      ? r.stdout
        .trim()
        .replace(/[\n\r]/g, '')
      : ''
  );
}
