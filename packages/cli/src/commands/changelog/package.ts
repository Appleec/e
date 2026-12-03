import type { ChangelogConfig } from './config';
import pc from 'ansis';
import { execSync } from '@elinzy/core';
import { readJsoncFile, writeJsoncFile } from '@/utils/jsonc';

interface PackageJsonLike {
  name?: string;
  version?: string;
  private?: boolean;
  [key: string]: unknown;
}

export async function readPackageJSON(config: ChangelogConfig): Promise<PackageJsonLike> {
  const file = await readJsoncFile('package.json', config.cwd);
  return (file.data ?? {}) as PackageJsonLike;
}

export async function writePackageJSON(config: ChangelogConfig, pkg: PackageJsonLike) {
  const file = await readJsoncFile('package.json', config.cwd);
  if (pkg.version !== undefined) file.modified.push([['version'], pkg.version]);
  if (pkg.name !== undefined) file.modified.push([['name'], pkg.name]);
  await writeJsoncFile(file);
}

export async function renamePackage(config: ChangelogConfig, newName: string) {
  const pkg = await readPackageJSON(config);
  const name = pkg.name || '';
  if (newName.startsWith('-')) {
    if (name.endsWith(newName)) {
      return;
    }
    newName = name + newName;
  }
  console.log(pc.blue('ℹ'), `Renaming npm package from \`${name}\` to \`${newName}\``);
  pkg.name = newName;
  await writePackageJSON(config, pkg);
}

export async function npmPublish(config: ChangelogConfig) {
  const pkg = await readPackageJSON(config);

  const args = [...(config.publish.args || [])];

  if (!config.publish.private && !pkg.private) {
    args.push('--access', 'public');
  }

  if (config.publish.tag) {
    args.push('--tag', config.publish.tag);
  }

  const isGithubActionsCI = Boolean(process.env.CI && process.env.GITHUB_ACTIONS);
  if (isGithubActionsCI && process.env.NPM_CONFIG_PROVENANCE !== 'false') {
    args.push('--provenance');
  }

  return execSync('npm', ['publish', ...args], { stdio: 'inherit', cwd: config.cwd });
}
