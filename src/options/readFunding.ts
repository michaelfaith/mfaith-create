import type { TakeInput } from 'bingo';
import { inputFromFile } from 'input-from-file';

import { swallowError } from '../utils/swallowError.ts';

export const readFunding = async (take: TakeInput): Promise<string | undefined> =>
  swallowError(await take(inputFromFile, { filePath: '.github/FUNDING.yml' }))
    ?.split(':')[1]
    ?.trim();
