import type { SemverBumpType } from './semver';
import type { RepoConfig, RepoProvider } from './repo';
import { resolve } from 'node:path';
import { getLastGitTag, getCurrentGitRef } from './git';
import { getRepoConfig, resolveRepoConfig } from './repo';

/**
 * Per-commit-type config: section title in the changelog and the semver bump
 * it contributes to (`true` only enables the type, without a title).
 */
export type ChangelogTypeConfig = { title: string; semver?: SemverBumpType } | boolean;

export interface ChangelogConfig {
  cwd: string;
  types: Record<string, ChangelogTypeConfig>;
  scopeMap: Record<string, string>;
  repo?: RepoConfig | string;
  tokens: Partial<Record<RepoProvider, string>>;
  from: string;
  to: string;
  newVersion?: string;
  signTags?: boolean;
  output: string | boolean;
  publish: {
    args?: string[];
    tag?: string;
    private?: boolean;
  };
  templates: {
    commitMessage?: string;
    tagMessage?: string;
    tagBody?: string;
  };
  noAuthors: boolean;
  excludeAuthors: string[];
  hideAuthorEmail?: boolean;
}

export type ResolvedChangelogConfig = Omit<ChangelogConfig, 'repo'> & {
  repo: RepoConfig;
};

const defaultOutput = 'CHANGELOG.md';

const getDefaultConfig = (): ChangelogConfig => ({
  types: {
    feat: { title: '🚀 Enhancements', semver: 'minor' },
    perf: { title: '🔥 Performance', semver: 'patch' },
    fix: { title: '🩹 Fixes', semver: 'patch' },
    refactor: { title: '💅 Refactors', semver: 'patch' },
    docs: { title: '📖 Documentation', semver: 'patch' },
    build: { title: '📦 Build', semver: 'patch' },
    types: { title: '🌊 Types', semver: 'patch' },
    chore: { title: '🏡 Chore' },
    examples: { title: '🏀 Examples' },
    test: { title: '✅ Tests' },
    style: { title: '🎨 Styles' },
    ci: { title: '🤖 CI' },
  },
  cwd: '',
  from: '',
  to: '',
  output: defaultOutput,
  scopeMap: {},
  tokens: {
    github:
      process.env.CHANGELOGEN_TOKENS_GITHUB || process.env.GITHUB_TOKEN || process.env.GH_TOKEN,
  },
  publish: {
    private: false,
    tag: 'latest',
    args: [],
  },
  templates: {
    commitMessage: 'chore(release): v{{newVersion}}',
    tagMessage: 'v{{newVersion}}',
    tagBody: 'v{{newVersion}}',
  },
  excludeAuthors: [],
  noAuthors: false,
});

/**
 * Resolves the changelog config: built-in defaults merged with CLI overrides
 * (no config file support), then fills in from/to/repo/output.
 */
export async function resolveChangelogConfig(
  cwd: string,
  overrides?: Partial<ChangelogConfig>,
): Promise<ResolvedChangelogConfig> {
  // Drop undefined overrides so they fall back to the defaults (mirroring the
  // deep-merge semantics of config loaders: undefined means "not specified")
  const definedOverrides = Object.fromEntries(
    Object.entries(overrides ?? {}).filter(([, v]) => v !== undefined),
  ) as Partial<ChangelogConfig>;

  const config: ChangelogConfig = {
    ...getDefaultConfig(),
    ...definedOverrides,
    cwd,
  };

  if (!config.from) {
    config.from = getLastGitTag(cwd) || '';
  }

  if (!config.to) {
    config.to = getCurrentGitRef(cwd) || '';
  }

  if (config.output) {
    config.output = config.output === true ? defaultOutput : resolve(cwd, config.output);
  } else {
    config.output = false;
  }

  if (!config.repo) {
    config.repo = await resolveRepoConfig(cwd);
  }

  if (typeof config.repo === 'string') {
    config.repo = getRepoConfig(config.repo);
  }

  return config as ResolvedChangelogConfig;
}
