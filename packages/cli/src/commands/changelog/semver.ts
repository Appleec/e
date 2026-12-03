import type { ChangelogConfig, ChangelogTypeConfig } from './config';
import type { GitCommit } from './git';
import pc from 'ansis';
import semver from 'semver';
import { readPackageJSON, writePackageJSON } from './package';

export type SemverBumpType =
  | 'major'
  | 'premajor'
  | 'minor'
  | 'preminor'
  | 'patch'
  | 'prepatch'
  | 'prerelease';

export function determineSemverChange(
  commits: GitCommit[],
  config: ChangelogConfig,
): SemverBumpType | null {
  let [hasMajor, hasMinor, hasPatch] = [false, false, false];
  for (const commit of commits) {
    const typeConfig = config.types[commit.type] as ChangelogTypeConfig | undefined;
    const semverType = typeof typeConfig === 'object' ? typeConfig.semver : undefined;
    if (semverType === 'major' || commit.isBreaking) {
      hasMajor = true;
    } else if (semverType === 'minor') {
      hasMinor = true;
    } else if (semverType === 'patch') {
      hasPatch = true;
    }
  }

  return hasMajor ? 'major' : hasMinor ? 'minor' : hasPatch ? 'patch' : null;
}

export type BumpVersionOptions = {
  type?: SemverBumpType;
  preid?: string;
  suffix?: string | boolean;
};

export async function bumpVersion(
  commits: GitCommit[],
  config: ChangelogConfig,
  opts: BumpVersionOptions = {},
): Promise<string | false> {
  let type = opts.type || determineSemverChange(commits, config) || 'patch';
  const originalType = type;

  const pkg = await readPackageJSON(config);
  const currentVersion = pkg.version || '0.0.0';

  if (currentVersion.startsWith('0.')) {
    if (type === 'major') {
      type = 'minor';
    } else if (type === 'minor') {
      type = 'patch';
    }
  }

  if (config.newVersion) {
    pkg.version = config.newVersion;
  } else if (type || opts.preid) {
    pkg.version =
      (opts.preid
        ? semver.inc(currentVersion, type, opts.preid)
        : semver.inc(currentVersion, type)) ?? undefined;
    config.newVersion = pkg.version;
  }

  if (opts.suffix) {
    const hash = commits[0]?.shortHash;
    const suffix =
      typeof opts.suffix === 'string'
        ? `-${opts.suffix}`
        : `-${fmtDate(new Date())}${hash ? `-${hash}` : ''}`;
    pkg.version = config.newVersion = config.newVersion!.split('-')[0] + suffix;
  }

  if (pkg.version === currentVersion) {
    return false;
  }

  console.log(
    pc.blue('ℹ'),
    `Bumping npm package version from \`${currentVersion}\` to \`${pkg.version}\` (${originalType})`,
  );

  await writePackageJSON(config, pkg);

  return pkg.version!;
}

function fmtDate(d: Date): string {
  // YYYYMMDD-HHMMSS: 20240919-140954
  const date = joinNumbers([d.getFullYear(), d.getMonth() + 1, d.getDate()]);
  const time = joinNumbers([d.getHours(), d.getMinutes(), d.getSeconds()]);
  return `${date}-${time}`;
}

function joinNumbers(items: number[]): string {
  return items.map((i) => (i + '').padStart(2, '0')).join('');
}
