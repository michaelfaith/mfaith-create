import type { TakeInput } from 'bingo';
import { inputFromFile } from 'input-from-file';

import { swallowError } from '../utils/swallowError.ts';

const knownHeadings = new Set([
  'building',
  'development',
  'formatting',
  'linting',
  'testing',
  'type checking',
]);

export const readDevelopmentDocumentation = async (
  take: TakeInput,
): Promise<string | undefined> => {
  const existing = swallowError(
    await take(inputFromFile, {
      filePath: '.github/DEVELOPMENT.md',
    }),
  );
  if (!existing) {
    return undefined;
  }

  return existing
    .split(/\n\n(?=##\s)/)
    .filter((section) => !knownHeadings.has(parseHeading(section)))
    .join('\n\n');
};

const parseHeading = (section: string) =>
  section
    .split('\n')[0]
    .replace(/^#+\s+/, '')
    .trim()
    .toLowerCase();
