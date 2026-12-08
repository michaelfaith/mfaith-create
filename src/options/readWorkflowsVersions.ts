import type { TakeInput } from 'bingo';
import { inputFromFiles } from 'input-from-file';

import type { WorkflowsVersions } from '../Options.ts';

export async function readWorkflowsVersions(take: TakeInput): Promise<WorkflowsVersions> {
  const workflowsVersions: WorkflowsVersions = {};

  let allFileContent: string[] = [];

  try {
    allFileContent = (
      await Promise.all([
        take(inputFromFiles, {
          globPatterns: ['.github/actions/**/*.yml', '.github/actions/**/*.yaml'],
        }),
        take(inputFromFiles, {
          globPatterns: ['.github/workflows/**/*.yml', '.github/workflows/**/*.yaml'],
        }),
      ])
    )
      .flat()
      .filter((file): file is string => typeof file === 'string');
  } catch {
    // Swallow errors, as we want to continue processing even if some files are missing or unreadable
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
}
