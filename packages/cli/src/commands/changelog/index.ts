import type { Args } from './types';
import { existsSync, promises as fsp } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import pc from 'ansis';
import { execSync } from '@elinzy/core';
import { resolveChangelogConfig } from './config';
import { getCurrentGitStatus, getGitDiff, parseCommits } from './git';
import { githubRelease } from './github';
import { generateMarkDown } from './markdown';
import { npmPublish, readPackageJSON, renamePackage } from './package';
import { bumpVersion } from './semver';

const symbols = {
  success: pc.green('✔'),
  info: pc.blue('ℹ'),
};

const run = async (args: Args = {}) => {
  const cwd = resolve(args.dir || '');
  process.chdir(cwd);

  const config = await resolveChangelogConfig(cwd, {
    from: args.from,
    to: args.to,
    output: args.output,
    newVersion: typeof args.newVersion === 'string' ? args.newVersion : undefined,
    noAuthors: args.noAuthors,
    hideAuthorEmail: args.hideAuthorEmail,
  });

  if (args.clean) {
    const dirty = getCurrentGitStatus(cwd);
    if (dirty) {
      console.error(pc.red('Working directory is not clean.'));
      process.exit(1);
    }
  }

  console.log(symbols.info, `Generating changelog for ${config.from || ''}...${config.to}`);

  const rawCommits = getGitDiff(config.from, config.to, config.cwd);

  // Parse commits as conventional commits
  const commits = parseCommits(rawCommits, config)
    .map((c) => ({ ...c, type: c.type.toLowerCase() }))
    .filter(
      (c) =>
        config.types[c.type] &&
        !(c.type === 'chore' && ['deps', 'release'].includes(c.scope) && !c.isBreaking),
    );

  // Shortcut for canary releases
  if (args.canary !== undefined && args.canary !== false) {
    if (args.bump === undefined) {
      args.bump = true;
    }
    if (args.versionSuffix === undefined) {
      args.versionSuffix = true;
    }
    if (args.nameSuffix === undefined && typeof args.canary === 'string') {
      args.nameSuffix = args.canary;
    }
  }

  // Rename package name optionally
  if (typeof args.nameSuffix === 'string') {
    await renamePackage(config, `-${args.nameSuffix}`);
  }

  // Bump version optionally (--no-bump skips bumping even when implied by --release)
  if (args.bump === true || (args.release && args.bump !== false)) {
    const newVersion = await bumpVersion(commits, config, getBumpVersionOptions(args));
    if (!newVersion) {
      console.error(pc.red('Unable to bump version based on changes.'));
      process.exit(1);
    }
    config.newVersion = newVersion;
  } else if (args.release) {
    // --release --no-bump: keep package.json untouched, resolve the version
    // (from -r or package.json) only for the title/commit/tag templates
    config.newVersion = config.newVersion || (await readPackageJSON(config)).version;
  }

  // Generate markdown
  const markdown = await generateMarkDown(commits, config);

  // Show changelog in CLI unless bumping or releasing
  const displayOnly = !args.bump && !args.release;
  if (displayOnly) {
    console.log('\n\n' + markdown + '\n\n');
  }

  // Update changelog file (only when bumping or releasing or when --output is specified as a file)
  if (typeof config.output === 'string' && (args.output || !displayOnly)) {
    let changelogMD: string;
    if (existsSync(config.output)) {
      console.log(symbols.info, `Updating ${config.output}`);
      changelogMD = await fsp.readFile(config.output, 'utf8');
    } else {
      console.log(symbols.info, `Creating  ${config.output}`);
      changelogMD = '# Changelog\n\n';
    }

    const lastEntry = changelogMD.match(/^###?\s+.*$/m);

    if (lastEntry) {
      changelogMD =
        changelogMD.slice(0, lastEntry.index) +
        markdown +
        '\n\n' +
        changelogMD.slice(lastEntry.index);
    } else {
      changelogMD += '\n' + markdown + '\n\n';
    }

    await fsp.writeFile(config.output, changelogMD);
  }

  // Commit and tag changes for release mode
  if (args.release) {
    if (args.commit !== false) {
      const filesToAdd = [config.output, 'package.json'].filter(
        (f) => f && typeof f === 'string',
      ) as string[];
      execSync('git', ['add', ...filesToAdd], { stdio: 'inherit', cwd });
      const msg = config.templates.commitMessage!.replaceAll('{{newVersion}}', config.newVersion!);
      execSync('git', ['commit', '-m', msg], { stdio: 'inherit', cwd });
    }
    if (args.tag !== false) {
      const msg = config.templates.tagMessage!.replaceAll('{{newVersion}}', config.newVersion!);
      const body = config.templates.tagBody!.replaceAll('{{newVersion}}', config.newVersion!);
      const tagArgs = [...(config.signTags ? ['-s'] : []), '-am', `${msg}`, `${body}`];
      execSync('git', ['tag', ...tagArgs], { stdio: 'inherit', cwd });
    }
    if (args.push === true) {
      execSync('git', ['push', '--follow-tags'], { stdio: 'inherit', cwd });
    }
    if (args.github !== false && config.repo?.provider === 'github') {
      await githubRelease(config, {
        version: config.newVersion!,
        body: markdown.split('\n').slice(2).join('\n'),
      });
    }
  }

  // Publish package optionally
  if (args.publish) {
    if (args.publishTag) {
      config.publish.tag = args.publishTag;
    }
    await npmPublish(config);
  }
};

function getBumpVersionOptions(args: Args) {
  if (args.versionSuffix) {
    return {
      suffix: args.versionSuffix,
    };
  }

  for (const type of [
    'major',
    'premajor',
    'minor',
    'preminor',
    'patch',
    'prepatch',
    'prerelease',
  ] as const) {
    const value = args[type];
    if (value) {
      if (type.startsWith('pre')) {
        return {
          type,
          preid: typeof value === 'string' ? value : '',
        };
      }
      return {
        type,
      };
    }
  }

  return {};
}

export const changelog = async (opts: Record<string, any> = {}) => {
  try {
    await run(opts as Args);
  } catch (error) {
    if (error instanceof Error) {
      console.error(pc.red(error.message));
    } else {
      console.error(error);
    }
    process.exit(1);
  }
};
