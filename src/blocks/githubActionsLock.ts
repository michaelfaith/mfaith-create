import { base } from '../base.ts';
import type { BlockWithoutProps } from './Block.ts';
import { githubActionsCi } from './githubActionsCi.ts';
import { CommandPhase } from './phases.ts';
import { resolveUses } from './workflows/resolveUses.ts';

export const githubActionsLock: BlockWithoutProps = base.createBlock({
  about: {
    name: 'GitHub Actions Lock',
    description: 'Generates a GitHub Actions Lock file for more secure workflows.',
  },
  produce({ options }) {
    return {
      extensions: [
        githubActionsCi({
          jobs: [
            {
              name: 'Actions Lock Verify',
              steps: [
                {
                  name: 'Checkout Repository',
                  uses: resolveUses('actions/checkout', 'v7', options.workflowsVersions),
                  with: {
                    'persist-credentials': false,
                  },
                },
                {
                  name: 'Verify Workflow Lockfile',
                  run: `gh extension install github/gh-actions-lock
gh actions-lock --verify`,
                  env: {
                    GH_TOKEN: '${{ github.token }}',
                  },
                },
              ],
            },
          ],
        }),
      ],
      scripts: [
        {
          commands: ['gh extension install github/gh-actions-lock', 'gh actions-lock'],
          onFailSuggestion:
            'Please install the GitHub CLI as well as the Actions Lock extension (`gh extension install github/gh-actions-lock`) and then run `gh actions-lock` to generate the lock file.',
          phase: CommandPhase.Process,
        },
      ],
    };
  },
});
