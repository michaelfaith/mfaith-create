import type { TakeInput } from 'bingo';
import { inputFromFileJson } from 'input-from-file-json';

import type { PartialPackageData } from '../types.ts';
import { swallowError } from '../utils/swallowError.ts';

export const readPackageData = async (take: TakeInput): Promise<PartialPackageData> =>
  swallowError(
    await take(inputFromFileJson, {
      filePath: './package.json',
    }),
  ) || {};
