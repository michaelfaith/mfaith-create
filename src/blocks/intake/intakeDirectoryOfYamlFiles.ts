import path from 'node:path/posix';

import type { IntakeDirectory } from 'bingo-fs';
import { load } from 'js-yaml';

const loadYaml = (fileContent: string): unknown => {
  try {
    return load(fileContent);
  } catch {
    return undefined;
  }
};

export const intakeDirectoryOfYamlFiles = (
  files: IntakeDirectory,
  parentPath = '',
): Record<string, unknown> => {
  const loadedFileEntries: [string, unknown][] = [];

  const fileEntries = Object.entries(files);

  for (const [filePath, fileEntry] of fileEntries) {
    const fullPath = path.join(parentPath, filePath);
    if (Array.isArray(fileEntry)) {
      loadedFileEntries.push([fullPath, loadYaml(fileEntry[0])]);
    } else if (fileEntry) {
      const loadedChildFiles = intakeDirectoryOfYamlFiles(fileEntry, fullPath);
      loadedFileEntries.push(...Object.entries(loadedChildFiles));
    }
  }

  return Object.fromEntries(loadedFileEntries);
};
