import { z } from 'zod';

import { base } from '../base.ts';
import type { WorkflowsVersions } from '../Options.ts';
import { getAllPossibleJobNames } from '../utils/getAllPossibleJobNames.ts';
import { getNodeMatrixVersions } from '../utils/getNodeMatrixVersions.ts';
import type { BlockWithProps } from './Block.ts';
import { formatWorkflowYaml } from './files/formatWorkflowYaml.ts';
import { intakeActionInput } from './intake/intakeActionInput.ts';
import { removeFiles } from './removeFiles.ts';
import { repositoryBranchRuleset } from './repositoryBranchRuleset.ts';
import { createMultiJobWorkflow } from './workflows/createMultiJobWorkflow.ts';
import { createSingleJobWorkflow } from './workflows/createSingleJobWorkflow.ts';
import { resolveUses } from './workflows/resolveUses.ts';
import { type WorkflowJob, workflowJobSchema } from './workflows/schema.ts';

const setupActionPath = '$/.github/actions/setup';
const checkoutAction = 'actions/checkout';

// The lock file doesn't cover composite actions, so the setup action always needs a hash.
const resolveSetupUses = (
  action: string,
  version: string,
  hash: string,
  workflowsVersions: WorkflowsVersions | undefined,
): string => {
  const resolved = resolveUses(action, version, workflowsVersions, true);
  return resolved === `${action}@${version}` ? `${action}@${hash} # ${version}` : resolved;
};

// The workflow doesn't grant any permissions, so each job needs to be able to read the repo.
const addReadPermission = (job: WorkflowJob): WorkflowJob => ({
  ...job,
  permissions: { contents: 'read', ...job.permissions },
});

const addSetupToSteps = (job: WorkflowJob): WorkflowJob => ({
  ...job,
  // Only add the step if the job didn't already have a step that uses the action.
  steps: job.steps.some(
    (step) => step.uses === setupActionPath || step.uses?.startsWith(checkoutAction),
  )
    ? job.steps
    : [{ uses: setupActionPath }, ...job.steps],
});

export interface GithubActionsCiProps {
  jobs?: WorkflowJob[] | undefined;
  nodeVersion?: string | number | undefined;
}

export const githubActionsCi: BlockWithProps<GithubActionsCiProps> = base.createBlock({
  about: {
    name: 'GitHub Actions CI',
    description: 'Creates the GitHub Actions CI workflow and the setup action that its jobs share.',
  },
  props: {
    jobs: z.array(workflowJobSchema).optional(),
    nodeVersion: z.union([z.number(), z.string()]).optional(),
  },
  intake({ files }) {
    const nodeVersionInput = intakeActionInput(
      files,
      ['.github', 'actions', 'setup', 'action.yaml'],
      'node-version',
    );
    if (!nodeVersionInput) {
      return undefined;
    }

    return { nodeVersion: String(nodeVersionInput.default) };
  },
  produce({ options, props }) {
    const { jobs, nodeVersion = options.node.pinned } = props;
    const { node } = options;

    const enginesVersionMatrix = getNodeMatrixVersions(node.supported);

    const jobsWithEnginesCheck =
      jobs &&
      [
        ...jobs.map(addSetupToSteps),
        {
          id: 'engines_check',
          name: 'Engines Check (Node.js ${{ matrix.node-version }})',
          strategy: {
            'fail-fast': false,
            matrix: {
              'node-version': enginesVersionMatrix,
            },
          },
          steps: [
            {
              uses: '$/.github/actions/setup',
              with: {
                cache: false,
                'install-flags': '--prod --engine-strict --ignore-scripts',
                'node-version': '${{ matrix.node-version }}',
              },
            },
          ],
        },
      ]
        .map(addReadPermission)
        .toSorted((a, b) =>
          a.id && b.id ? a.id.localeCompare(b.id) : a.name.localeCompare(b.name),
        );

    return {
      extensions: [
        repositoryBranchRuleset({
          requiredStatusChecks: jobsWithEnginesCheck?.flatMap((job) => getAllPossibleJobNames(job)),
        }),
      ],
      files: {
        '.github': {
          actions: {
            setup: {
              'action.yml': formatWorkflowYaml({
                name: 'Setup',
                description: 'Sets up the repo for a typical CI job',
                inputs: {
                  cache: {
                    description: 'Cache the pnpm store',
                    default: true,
                    required: false,
                  },
                  'install-flags': {
                    description: 'Flags to pass to `pnpm install`',
                    required: false,
                    type: 'string',
                  },
                  'node-version': {
                    description: 'Node.js version to use',
                    default: String(nodeVersion).split('.')[0],
                    required: false,
                  },
                  'skip-checkout': {
                    description: 'Skip the checkout step if the repo is already checked out',
                    default: false,
                    required: false,
                  },
                },
                runs: {
                  steps: [
                    {
                      uses: resolveSetupUses(
                        'actions/checkout',
                        'v7.0.1',
                        '3d3c42e5aac5ba805825da76410c181273ba90b1',
                        options.workflowsVersions,
                      ),
                      if: "${{ inputs.skip-checkout == 'false' }}",
                      with: {
                        'persist-credentials': false,
                      },
                    },
                    {
                      uses: resolveSetupUses(
                        'pnpm/setup',
                        'v3.2.0',
                        '731dfb6463bbd11c11fd0ee11fe00ed0e36d48a1',
                        options.workflowsVersions,
                      ),
                      with: {
                        cache: '${{ inputs.cache }}',
                        install: "${{ inputs.install-flags == '' }}",
                        runtime: 'node@${{ inputs.node-version }}',
                      },
                    },
                    {
                      run: 'pnpm install $INSTALL_FLAGS',
                      if: "${{ inputs.install-flags != '' }}",
                      env: { INSTALL_FLAGS: '${{ inputs.install-flags }}' },
                      shell: 'bash',
                    },
                  ],
                  using: 'composite',
                },
              }),
            },
          },
          workflows: {
            'ci.yml':
              jobsWithEnginesCheck &&
              createMultiJobWorkflow({
                name: 'CI',
                on: {
                  pull_request: null,
                  push: {
                    branches: ['main'],
                  },
                },
                permissions: {},
                jobs: jobsWithEnginesCheck,
              }),
            'pr-review-requested.yml': createSingleJobWorkflow({
              name: 'PR Review Requested',
              on: {
                pull_request_target: {
                  types: ['review_requested'],
                },
              },
              job: {
                permissions: {
                  'pull-requests': 'write',
                },
                steps: [
                  {
                    name: 'Remove waiting for author label',
                    run: 'gh issue edit "${PULL_REQUEST_NUMBER}" --remove-label "status: waiting for author"',
                    env: {
                      GH_TOKEN: '${{ secrets.GITHUB_TOKEN }}',
                      GH_REPO: '${{ github.repository }}',
                      PULL_REQUEST_NUMBER: '${{ github.event.pull_request.number }}',
                    },
                  },
                  {
                    if: 'failure()',
                    run: 'echo "Don\'t worry if the previous step failed."\necho "See https://github.com/actions-ecosystem/action-remove-labels/issues/221."\n',
                  },
                ],
              },
              // This only edits a label, and never checks out or runs code from the pull request.
            }).replace(
              'pull_request_target:',
              'pull_request_target: # zizmor: ignore[dangerous-triggers]',
            ),
          },
        },
      },
    };
  },
  transition() {
    return {
      extensions: [
        removeFiles({
          files: [
            '.circleci',
            '.github/actions/setup/action.yaml',
            '.github/workflows/ci.yaml',
            '.github/workflows/pr-review-requested.yaml',
            'travis.{yaml,yml}',
          ],
        }),
      ],
    };
  },
});
