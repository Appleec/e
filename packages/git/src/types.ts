export interface GitOptions {
  cwd?: string;
  cmd?: string;
  logger?: boolean;
}

export type GitExtendOptions = GitOptions & {
  forEachRef?: boolean;
  lsRemote?: boolean;
  remote?: string;
  ref?: string;
  short?: boolean;
  from?: string;
  to?: string;
  match?: string | string[];
  include?: string | string[];
  exclude?: string | string[];
};
