import { base } from '../base.ts';
import type { BlockWithoutProps } from './Block.ts';
import { cspell } from './cspell.ts';
import { removeFiles } from './removeFiles.ts';
import { createSingleJobWorkflow } from './workflows/createSingleJobWorkflow.ts';
import { resolveUses } from './workflows/resolveUses.ts';

export const lintPr: BlockWithoutProps = base.createBlock({
  about: {
    name: 'Lint PR',
    description:
      'Creates a workflow to check that PR titles follow the conventional commits format.',
  },
  produce({ options }) {
    return {
      extensions: [cspell({ words: ['amannn'] })],
      files: {
        '.github': {
          workflows: {
            'lint-pr.yml': createSingleJobWorkflow({
              name: 'Lint PR',
              on: {
                pull_request: {
                  types: ['edited', 'opened', 'reopened'],
                },
              },
              job: {
                name: 'Validate PR Title',
                if: "${{ !endsWith(github.actor, '[bot]') && !contains(github.event.pull_request.labels.*.name, 'autorelease') }}",
                permissions: {
                  'pull-requests': 'read',
                },
                'runs-on': 'ubuntu-slim',
                steps: [
                  {
                    uses: resolveUses(
                      'amannn/action-semantic-pull-request',
                      'v6.1.4',
                      options.workflowsVersions,
                    ),
                    env: {
                      GITHUB_TOKEN: '${{ secrets.GITHUB_TOKEN }}',
                    },
                  },
                ],
              },
            }),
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
            '.github/workflows/accessibility-alt-text-bot.{yaml,yml}',
            '.github/workflows/compliance.{yaml,yml}',
            '.github/workflows/octoguide.yml',
            '.github/workflows/octoguide.yaml',
          ],
        }),
      ],
    };
  },
});
