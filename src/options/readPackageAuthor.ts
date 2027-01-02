import parse from 'parse-author';

import type { PartialPackageData } from '../types.ts';

export interface PackageAuthor {
  email?: string | undefined;
  name?: string | undefined;
  url?: string | undefined;
}

export const readPackageAuthor = async (
  getPackageDataFull: () => Promise<PartialPackageData>,
): Promise<PackageAuthor> => {
  const packageData = await getPackageDataFull();

  switch (typeof packageData.author) {
    case 'object':
      return packageData.author;

    case 'string':
      return parse(packageData.author);

    default:
      return {};
  }
};
