import type { ResolvedChangelogConfig } from './config';
import { existsSync, promises as fsp } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import pc from 'ansis';
import yaml from 'yaml';
import { openURL } from './exec';

export interface GithubOptions {
  repo: string;
  token: string;
}

export interface GithubRelease {
  id?: string;
  tag_name: string;
  name?: string;
  body?: string;
  draft?: boolean;
  prerelease?: boolean;
}

export async function getGithubReleaseByTag(
  config: ResolvedChangelogConfig,
  tag: string,
): Promise<GithubRelease> {
  return await githubFetch(config, `/repos/${config.repo.repo}/releases/tags/${tag}`);
}

export async function createGithubRelease(config: ResolvedChangelogConfig, body: GithubRelease) {
  return await githubFetch(config, `/repos/${config.repo.repo}/releases`, {
    method: 'POST',
    body,
  });
}

export async function updateGithubRelease(
  config: ResolvedChangelogConfig,
  id: string,
  body: GithubRelease,
) {
  return await githubFetch(config, `/repos/${config.repo.repo}/releases/${id}`, {
    method: 'PATCH',
    body,
  });
}

export type SyncGithubReleaseResult =
  | { status: 'manual'; url: string; error?: unknown }
  | { status: 'updated' | 'created'; id?: string };

export async function syncGithubRelease(
  config: ResolvedChangelogConfig,
  release: { version: string; body: string },
): Promise<SyncGithubReleaseResult> {
  const currentGhRelease = await getGithubReleaseByTag(config, `v${release.version}`).catch(
    () => undefined,
  );

  const ghRelease: GithubRelease = {
    tag_name: `v${release.version}`,
    name: `v${release.version}`,
    body: release.body,
  };

  if (!config.tokens.github) {
    return {
      status: 'manual',
      url: githubNewReleaseURL(config, release),
    };
  }

  try {
    const newGhRelease = await (currentGhRelease
      ? updateGithubRelease(config, currentGhRelease.id!, ghRelease)
      : createGithubRelease(config, ghRelease));
    return {
      status: currentGhRelease ? 'updated' : 'created',
      id: newGhRelease.id,
    };
  } catch (error) {
    return {
      status: 'manual',
      error,
      url: githubNewReleaseURL(config, release),
    };
  }
}

export function githubNewReleaseURL(
  config: ResolvedChangelogConfig,
  release: { version: string; body: string },
) {
  return `https://${config.repo.domain}/${config.repo.repo}/releases/new?tag=v${
    release.version
  }&title=v${release.version}&body=${encodeURIComponent(release.body)}`;
}

export async function resolveGithubToken(
  config: ResolvedChangelogConfig,
): Promise<string | undefined> {
  const env =
    process.env.CHANGELOGEN_TOKENS_GITHUB || process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (env) {
    return env;
  }

  const configHome = process.env.XDG_CONFIG_HOME || join(homedir(), '.config');
  const ghCLIPath = join(configHome, 'gh', 'hosts.yml');
  if (existsSync(ghCLIPath)) {
    const yamlContents = await fsp.readFile(ghCLIPath, 'utf8');
    const ghCLIConfig = yaml.parse(yamlContents) as Record<string, { oauth_token?: string }>;
    if (ghCLIConfig && ghCLIConfig[config.repo.domain || 'github.com']) {
      return ghCLIConfig[config.repo.domain || 'github.com'].oauth_token;
    }
  }

  return undefined;
}

/**
 * Creates or updates the GitHub release for the given version, falling back to
 * opening the browser (or printing the URL) when no token is available.
 */
export async function githubRelease(
  config: ResolvedChangelogConfig,
  release: { version: string; body: string },
) {
  if (!config.tokens.github) {
    config.tokens.github = await resolveGithubToken(config).catch(() => undefined);
  }

  // Transform body to be better rendered on Github releases
  release = {
    ...release,
    body: release.body.replaceAll(/\(\[(@.+)\]\(.+\)\)/g, '($1)'),
  };

  const result = await syncGithubRelease(config, release);
  if (result.status === 'manual') {
    if (result.error) {
      console.error(pc.red(String(result.error)));
      process.exitCode = 1;
    }
    await openURL(result.url)
      .then(() => {
        console.log(pc.blue('ℹ'), 'Followup in the browser to manually create the release.');
      })
      .catch(() => {
        console.log(
          pc.blue('ℹ'),
          `Open this link to manually create a release: \n${pc.cyan.underline(result.url)}\n`,
        );
      });
  } else {
    console.log(pc.green('✔'), `Synced ${pc.cyan(`v${release.version}`)} to Github releases!`);
  }
}

// --- Internal utils ---

interface GithubFetchOptions {
  method?: string;
  body?: GithubRelease;
}

async function githubFetch(
  config: ResolvedChangelogConfig,
  url: string,
  opts: GithubFetchOptions = {},
): Promise<any> {
  const headers = new Headers();
  headers.set('x-github-api-version', '2022-11-28');
  if (opts.body) {
    headers.set('content-type', 'application/json');
  }
  if (config.tokens.github) {
    headers.set('authorization', `Bearer ${config.tokens.github}`);
  }

  const baseURL =
    config.repo.domain === 'github.com'
      ? 'https://api.github.com'
      : `https://${config.repo.domain}/api/v3`;

  const res = await fetch(baseURL + url, {
    method: opts.method,
    headers,
    ...(opts.body && { body: JSON.stringify(opts.body) }),
  });

  if (!res.ok) {
    throw new Error(`GitHub API ${res.status}: ${await res.text()}`);
  }

  return await res.json();
}
