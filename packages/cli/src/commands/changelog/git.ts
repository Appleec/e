import type { ChangelogConfig } from './config';
import { safeExecSync } from '@elinzy/core';

export interface GitCommitAuthor {
  name: string;
  email: string;
}

export interface RawGitCommit {
  message: string;
  body: string;
  shortHash: string;
  author: GitCommitAuthor;
}

export interface Reference {
  type: 'hash' | 'issue' | 'pull-request';
  value: string;
}

export interface GitCommit extends RawGitCommit {
  description: string;
  type: string;
  scope: string;
  references: Reference[];
  authors: GitCommitAuthor[];
  isBreaking: boolean;
}

/** Runs a git command and returns its trimmed stdout (empty string on failure). */
function git(args: string[], cwd?: string): string {
  return safeExecSync('git', args, cwd ? { cwd } : undefined);
}

export function getLastGitTag(cwd?: string) {
  return git(['describe', '--tags', '--abbrev=0'], cwd)?.split('\n').at(-1);
}

export function getCurrentGitBranch(cwd?: string) {
  return git(['rev-parse', '--abbrev-ref', 'HEAD'], cwd);
}

export function getCurrentGitTag(cwd?: string) {
  return git(['tag', '--points-at', 'HEAD'], cwd);
}

export function getCurrentGitRef(cwd?: string) {
  return getCurrentGitTag(cwd) || getCurrentGitBranch(cwd);
}

export function getGitRemoteURL(cwd: string, remote = 'origin') {
  return git(['remote', 'get-url', remote], cwd);
}

export function getCurrentGitStatus(cwd?: string) {
  return git(['status', '--porcelain'], cwd);
}

export function getGitDiff(from: string | undefined, to = 'HEAD', cwd?: string): RawGitCommit[] {
  // https://git-scm.com/docs/pretty-formats
  const r = git(
    [
      '--no-pager',
      'log',
      `${from ? `${from}...` : ''}${to}`,
      '--pretty=----%n%s|%h|%an|%ae%n%b',
      '--name-status',
    ],
    cwd,
  );
  if (!r) return [];

  return r
    .split('----\n')
    .splice(1)
    .map((line) => {
      const [firstLine, ..._body] = line.split('\n');
      const [message, shortHash, authorName, authorEmail] = firstLine.split('|');
      return {
        message,
        shortHash,
        author: { name: authorName, email: authorEmail },
        body: _body.join('\n'),
      } as RawGitCommit;
    });
}

export function parseCommits(commits: RawGitCommit[], config: ChangelogConfig): GitCommit[] {
  return commits
    .map((commit) => parseGitCommit(commit, config))
    .filter((commit): commit is GitCommit => Boolean(commit));
}

// https://www.conventionalcommits.org/en/v1.0.0/
// https://regex101.com/r/FSfNvA/1
const ConventionalCommitRegex =
  /(?<emoji>:.+:|(\uD83C[\uDF00-\uDFFF])|(\uD83D[\uDC00-\uDE4F\uDE80-\uDEFF])|[☀-⭕])?( *)?(?<type>[a-z]+)(\((?<scope>.+)\))?(?<breaking>!)?: (?<description>.+)/i;
const CoAuthoredByRegex = /co-authored-by:\s*(?<name>.+)(<(?<email>.+)>)/gim;
const PullRequestRE = /\([ a-z]*(#\d+)\s*\)/gm;
const IssueRE = /(#\d+)/gm;

export function parseGitCommit(commit: RawGitCommit, config: ChangelogConfig): GitCommit | null {
  const match = commit.message.match(ConventionalCommitRegex);
  if (!match) {
    return null;
  }

  const type = match.groups!.type;
  const hasBreakingBody = /breaking change:/i.test(commit.body);

  let scope = match.groups!.scope || '';
  scope = config.scopeMap[scope] || scope;

  const isBreaking = Boolean(match.groups!.breaking || hasBreakingBody);
  let description = match.groups!.description;

  // Extract references from message
  const references: Reference[] = [];
  for (const m of description.matchAll(PullRequestRE)) {
    references.push({ type: 'pull-request', value: m[1] });
  }
  for (const m of description.matchAll(IssueRE)) {
    if (!references.some((i) => i.value === m[1])) {
      references.push({ type: 'issue', value: m[1] });
    }
  }
  references.push({ value: commit.shortHash, type: 'hash' });

  // Remove references and normalize
  description = description.replace(PullRequestRE, '').trim();

  // Find all authors
  const authors: GitCommitAuthor[] = [commit.author];
  for (const match of commit.body.matchAll(CoAuthoredByRegex)) {
    authors.push({
      name: (match.groups?.name || '').trim(),
      email: (match.groups?.email || '').trim(),
    });
  }

  return {
    ...commit,
    authors,
    description,
    type,
    scope,
    references,
    isBreaking,
  };
}
