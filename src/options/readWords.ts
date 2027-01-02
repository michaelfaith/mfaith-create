import type { TakeInput } from 'bingo';
import { inputFromFileJson } from 'input-from-file-json';

import { swallowErrorAsync } from '../utils/swallowErrorAsync.ts';

export const readWords = async (take: TakeInput): Promise<string[] | undefined> => {
  const cspell =
    (await swallowErrorAsync(
      take(inputFromFileJson, {
        filePath: './cspell.json',
      }),
    )) || {};

  return (cspell as { words?: string[] }).words;
};
