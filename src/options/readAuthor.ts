import type { ExecaError, Result } from 'execa';

import type { PackageAuthor } from './readPackageAuthor.ts';

export const readAuthor = async (
  getPackageAuthor: () => Promise<PackageAuthor>,
  getNpmDefaults: () => Promise<undefined | { name?: string }>,
  getGitUser: () => Promise<ExecaError | Result | undefined>,
  owner: string | undefined,
): Promise<string | undefined> =>
  (await getPackageAuthor()).name ||
  (await getNpmDefaults())?.name ||
  (await getGitUser())?.stdout?.toString() ||
  owner;
