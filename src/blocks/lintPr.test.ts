import { testBlock } from 'bingo-stratum-testers';
import { describe, expect, test } from 'vitest';

import { lintPr } from './lintPr.ts';
import { optionsBase } from './options.fakes.ts';

describe(lintPr, () => {
  test('production', () => {
    const creation = testBlock(lintPr, {
      options: optionsBase,
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "extensions": [
          {
            "block": "[Block CSpell]",
            "props": {
              "words": [
                "amannn",
              ],
            },
          },
        ],
        "files": {
          ".github": {
            "workflows": {
              "lint-pr.yml": "name: Lint PR

      on:
        pull_request:
          types:
            - edited
            - opened
            - reopened

      jobs:
        validate_pr_title:
          name: Validate PR Title
          if: \${{ !endsWith(github.actor, '[bot]') && !contains(github.event.pull_request.labels.*.name, 'autorelease') }}
          runs-on: ubuntu-slim
          permissions:
            pull-requests: read
          steps:
            - uses: amannn/action-semantic-pull-request@v6.1.4
              env:
                GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}
      ",
            },
          },
        },
      }
    `);
  });

  test('transition mode without files', () => {
    const creation = testBlock(lintPr, {
      mode: 'transition',
      options: optionsBase,
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "extensions": [
          {
            "block": "[Block CSpell]",
            "props": {
              "words": [
                "amannn",
              ],
            },
          },
          {
            "block": "[Block Remove Files]",
            "props": {
              "files": [
                ".github/workflows/accessibility-alt-text-bot.{yaml,yml}",
                ".github/workflows/compliance.{yaml,yml}",
                ".github/workflows/octoguide.yml",
                ".github/workflows/octoguide.yaml",
              ],
            },
          },
        ],
        "files": {
          ".github": {
            "workflows": {
              "lint-pr.yml": "name: Lint PR

      on:
        pull_request:
          types:
            - edited
            - opened
            - reopened

      jobs:
        validate_pr_title:
          name: Validate PR Title
          if: \${{ !endsWith(github.actor, '[bot]') && !contains(github.event.pull_request.labels.*.name, 'autorelease') }}
          runs-on: ubuntu-slim
          permissions:
            pull-requests: read
          steps:
            - uses: amannn/action-semantic-pull-request@v6.1.4
              env:
                GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}
      ",
            },
          },
        },
      }
    `);
  });
});
