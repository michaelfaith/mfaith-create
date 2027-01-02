import type { TakeInput } from 'bingo';
import { inputFromFiles } from 'input-from-file';

import type { WorkflowsVersions } from '../Options.ts';

export const readWorkflowsVersions = async (take: TakeInput): Promise<WorkflowsVersions> => {
  const workflowsVersions: WorkflowsVersions = {};

  let allFileContent: string[] | Error;

  try {
    allFileContent = await take(inputFromFiles, {
      globPatterns: [
        '.github/actions/**/*.yml',
        '.github/actions/**/*.yaml',
        '.github/workflows/**/*.yml',
        '.github/workflows/**/*.yaml',
      ],
    });
  } catch {
    return workflowsVersions;
  }

  if (!Array.isArray(allFileContent)) {
    return workflowsVersions;
  }

  for (const file of allFileContent) {
    for (const match of file.matchAll(/uses:\s*(\w.+)/g)) {
      const [, uses] = match;
      collectUses(uses);
    }
  }

  function collectUses(uses: string) {
    const matched = /([^#@]+)@([^ #]+)(?: # ([a-z\d.]+))?/.exec(uses);
    if (!matched) {
      return;
    }

    const [, action, actual, commented] = matched;

    workflowsVersions[action] ??= {};

    if (commented) {
      workflowsVersions[action][commented] ??= {};
      workflowsVersions[action][commented].hash = actual;
    } else {
      workflowsVersions[action][actual] ??= {};
      workflowsVersions[action][actual].pinned = true;
    }
  }

  return workflowsVersions;
};
