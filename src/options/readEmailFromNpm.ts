import type { UserInfo } from 'npm-user';

import type { PackageAuthor } from './readPackageAuthor.ts';

export const readEmailFromNpm = async (
  getNpmDefaults: () => Promise<undefined | UserInfo>,
  getPackageAuthor: () => Promise<PackageAuthor>,
): Promise<string | undefined> =>
  (await getNpmDefaults())?.email ?? (await getPackageAuthor()).email;
