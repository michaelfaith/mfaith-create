import type { PartialPackageData } from '../types.ts';

export const readKeywords = async (
  getPackageData: () => Promise<PartialPackageData>,
): Promise<string[] | undefined> => {
  const { keywords } = await getPackageData();

  return keywords && Array.from(new Set((await getPackageData()).keywords)).sort();
};
