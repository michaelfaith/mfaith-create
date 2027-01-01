import { base } from '../base.ts';
import type { BlockWithoutProps } from './Block.ts';
import { cspell } from './cspell.ts';
import { githubActionsCi } from './githubActionsCi.ts';
import { resolveUses } from './workflows/resolveUses.ts';

export const zizmor: BlockWithoutProps = base.createBlock({
  about: {
    name: 'zizmor',
    description: 'Scans GitHub Actions workflows for security issues with zizmor in CI.',
  },
  produce({ options }) {
    return {
      extensions: [
        cspell({ words: ['zizmor', 'zizmorcore'] }),
        githubActionsCi({
          jobs: [
            {
              name: 'Zizmor',
              steps: [
                {
                  name: 'Checkout Repository',
                  uses: resolveUses('actions/checkout', 'v7', options.workflowsVersions),
                  with: {
                    'persist-credentials': false,
                  },
                },
                {
                  name: 'Run Zizmor',
                  uses: resolveUses(
                    'zizmorcore/zizmor-action',
                    'v0.9.2',
                    options.workflowsVersions,
                  ),
                  // Annotations can't be used along with advanced security, which isn't available
                  // for every repository and would need the `security-events: write` permission.
                  with: {
                    'advanced-security': false,
                    annotations: true,
                  },
                },
              ],
            },
          ],
        }),
      ],
    };
  },
});
