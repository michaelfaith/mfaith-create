import type { PartialPackageData } from '../types.ts';

export const readAccess = async (
  getPackageData: () => Promise<PartialPackageData | undefined>,
): Promise<'public' | 'restricted'> => (await getPackageData())?.publishConfig?.access ?? 'public';
