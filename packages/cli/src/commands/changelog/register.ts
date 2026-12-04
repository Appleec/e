import { Command, Option } from 'commander';

import { changelog } from './index';

export const register = (program: Command) => {
  program
    .command('changelog')
    .description('Generate changelog from conventional commits')
    .usage('[dir] [options]')

    // Directory
    .argument('[dir]', 'Working directory (default: current directory)')

    // Range
    .option('--from <ref>', 'Start reference (default: last git tag)')
    .option('--to <ref>', 'End reference (default: current git ref)')

    // Output
    .option('--output [file]', 'Write the changelog to a file (default: CHANGELOG.md)')

    // Version
    .option('-r, --new-version <version>', 'Use the specified version number')

    // Clean
    .option('--clean', 'Fail if the working directory is not clean')

    // Authors
    .option('--no-authors', 'Do not list contributors')
    .option('--hide-author-email', 'Hide contributor email addresses')

    // Bump / Release
    .option('--bump', 'Bump the version in package.json')
    .option('--no-bump', 'Skip version bumping even when implied by --release or --canary')
    .option('--release', 'Release mode: bump, update changelog, commit, tag, and optionally push')
    .option('--no-commit', 'Release mode: skip the git commit')
    .option('--no-tag', 'Release mode: skip the git tag')
    .option('--push', 'Release mode: push with --follow-tags')
    .option('--no-github', 'Release mode: skip the GitHub release')

    // Publish
    .option('--publish', 'Publish the package to npm')
    .option('--publish-tag <tag>', 'Publish to the given npm tag (default: latest)')

    // Canary
    .addOption(new Option('--canary [suffix]', 'Canary release: bump with a version suffix'))
    .option('--name-suffix <suffix>', 'Rename the package with the given suffix')
    .addOption(new Option('--version-suffix [suffix]', 'Append a suffix to the version'))

    // Forced bump types
    .option('--major', 'Bump the major version')
    .option('--minor', 'Bump the minor version')
    .option('--patch', 'Bump the patch version')
    .addOption(new Option('--premajor [preid]', 'Bump to a premajor version'))
    .addOption(new Option('--preminor [preid]', 'Bump to a preminor version'))
    .addOption(new Option('--prepatch [preid]', 'Bump to a prepatch version'))
    .addOption(new Option('--prerelease [preid]', 'Bump to a prerelease version'))

    .action((dir: string | undefined, options) => {
      changelog({
        ...options,
        dir,
        // Commander negation: `--no-authors` sets `authors` to false
        noAuthors: options.authors === false,
        output: options.output,
        canary: options.canary,
        nameSuffix: options.nameSuffix,
        versionSuffix: options.versionSuffix,
        newVersion: options.newVersion,
      });
    });
};
