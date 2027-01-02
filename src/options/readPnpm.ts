import type { PartialPackageData } from '../types.ts';

export const readPnpm = async (packageData: () => Promise<PartialPackageData>): Promise<string> => {
  const { packageManager } = await packageData();

  return packageManager?.startsWith('pnpm@') ? packageManager.slice('pnpm@'.length) : '11.22.0';
};
