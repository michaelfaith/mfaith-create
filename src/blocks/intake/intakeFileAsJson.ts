import type { IntakeDirectory } from 'bingo-fs';
import JSON5 from 'json5';

import { intakeFile } from './intakeFile.ts';

export const intakeFileAsJson = (
  files: IntakeDirectory,
  filePath: string[],
): Record<string, unknown> | undefined => {
  const file = intakeFile(files, filePath);

  try {
    return file && JSON5.parse<Record<string, unknown> | undefined>(file[0]);
  } catch {
    return undefined;
  }
};
