import { base } from '../base.ts';
import type { BlockWithoutProps } from './Block.ts';
import { githubActionsCi } from './githubActionsCi.ts';
import { packageJson } from './packageJson.ts';
import { removeWorkflows } from './removeWorkflows.ts';

export const pnpmDedupe: BlockWithoutProps = base.createBlock({
  about: {
    name: 'pnpm Dedupe',
    description: 'Deduplicates dependencies with pnpm and checks for duplicates in CI.',
  },
  produce() {
    return {
      extensions: [
        githubActionsCi({
          jobs: [
            {
              name: 'Dedupe Check',
              steps: [{ run: 'pnpm dedupe --check' }],
            },
          ],
        }),
        packageJson({
          cleanupCommands: ['pnpm dedupe --prefer-offline'],
        }),
      ],
    };
  },
  transition() {
    return {
      extensions: [
        removeWorkflows({
          workflows: ['lint-packages'],
        }),
      ],
    };
  },
});
