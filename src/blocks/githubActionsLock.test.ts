import { testBlock } from 'bingo-stratum-testers';
import { describe, expect, test } from 'vitest';

import { githubActionsLock } from './githubActionsLock.ts';
import { optionsBase } from './options.fakes.ts';

describe(githubActionsLock, () => {
  test('production', () => {
    const creation = testBlock(githubActionsLock, {
      options: optionsBase,
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "extensions": [
          {
            "block": "[Block GitHub Actions CI]",
            "props": {
              "jobs": [
                {
                  "name": "Actions Lock Verify",
                  "steps": [
                    {
                      "name": "Checkout Repository",
                      "uses": "actions/checkout@v7",
                      "with": {
                        "persist-credentials": false,
                      },
                    },
                    {
                      "env": {
                        "GH_TOKEN": "\${{ github.token }}",
                      },
                      "name": "Verify Workflow Lockfile",
                      "run": "gh extension install github/gh-actions-lock
      gh actions-lock --verify",
                    },
                  ],
                },
              ],
            },
          },
        ],
        "scripts": [
          {
            "commands": [
              "gh extension install github/gh-actions-lock",
              "gh actions-lock",
            ],
            "onFailSuggestion": "Please install the GitHub CLI as well as the Actions Lock extension (\`gh extension install github/gh-actions-lock\`) and then run \`gh actions-lock\` to generate the lock file.",
            "phase": 3,
          },
        ],
      }
    `);
  });
});
