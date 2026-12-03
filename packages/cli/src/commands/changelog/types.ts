/**
 * The parsed command-line arguments for the changelog command.
 *
 * Optional-value flags (`canary`, `versionSuffix`, `pre*` types) are
 * `undefined` when not passed, `true` when passed without a value, and the
 * string value when given one.
 */
export interface Args {
  dir?: string;
  from?: string;
  to?: string;
  output?: string | boolean;
  newVersion?: string;
  clean?: boolean;
  noAuthors?: boolean;
  hideAuthorEmail?: boolean;
  bump?: boolean;
  release?: boolean;
  commit?: boolean;
  tag?: boolean;
  push?: boolean;
  github?: boolean;
  publish?: boolean;
  publishTag?: string;
  canary?: string | boolean;
  nameSuffix?: string;
  versionSuffix?: string | boolean;
  major?: boolean;
  minor?: boolean;
  patch?: boolean;
  premajor?: string | boolean;
  preminor?: string | boolean;
  prepatch?: string | boolean;
  prerelease?: string | boolean;
}
