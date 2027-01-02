import type { TakeInput } from 'bingo';
import { inputFromScript } from 'input-from-script';

export const readEmailFromGit = async (take: TakeInput): Promise<string | undefined> =>
  (await take(inputFromScript, { command: 'git config --get user.email' })).stdout?.toString();
