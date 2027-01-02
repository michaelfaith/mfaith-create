import type { PartialPackageData } from '../types.ts';

export const readPackageName = async (
  getPackageData: () => Promise<PartialPackageData>,
  getRepository: () => Promise<string | undefined>,
  options: { packageName?: string },
): Promise<string | undefined> => {
  const packageData = await getPackageData();

  return options.packageName ?? packageData.name ?? (await getRepository());
};
