import { formatWorkflowYaml } from '../files/formatWorkflowYaml.ts';
import { createJobName } from './createJobName.ts';
import type { SingleJobWorkflow } from './schema.ts';

export function createSingleJobWorkflow({
  concurrency,
  job,
  name,
  on,
  permissions,
}: SingleJobWorkflow): string {
  return formatWorkflowYaml({
    name,
    on,
    concurrency,
    permissions,
    jobs: {
      [job.id ?? createJobName(job.name ?? name)]: {
        ...(job.name && { name: job.name }),
        ...(job.if && { if: job.if }),
        'runs-on': job['runs-on'] || 'ubuntu-latest',
        permissions: job.permissions,
        steps: job.steps,
      },
    },
  });
}
