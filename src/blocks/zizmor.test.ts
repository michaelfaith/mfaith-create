import { testBlock } from 'bingo-stratum-testers';
import { describe, expect, test } from 'vitest';

import { optionsBase } from './options.fakes.ts';
import { zizmor } from './zizmor.ts';

describe(zizmor, () => {
  test('production', () => {
    const creation = testBlock(zizmor, {
      options: optionsBase,
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "extensions": [
          {
            "block": "[Block CSpell]",
            "props": {
              "words": [
                "zizmor",
                "zizmorcore",
              ],
            },
          },
          {
            "block": "[Block GitHub Actions CI]",
            "props": {
              "jobs": [
                {
                  "name": "Zizmor",
                  "steps": [
                    {
                      "name": "Checkout Repository",
                      "uses": "actions/checkout@v7",
                      "with": {
                        "persist-credentials": false,
                      },
                    },
                    {
                      "name": "Run Zizmor",
                      "uses": "zizmorcore/zizmor-action@v0.9.2",
                      "with": {
                        "advanced-security": false,
                        "annotations": true,
                      },
                    },
                  ],
                },
              ],
            },
          },
        ],
      }
    `);
  });

  test('with existing workflow versions', () => {
    const creation = testBlock(zizmor, {
      options: {
        ...optionsBase,
        workflowsVersions: {
          'actions/checkout': { 'v7.0.1': { pinned: true } },
          'zizmorcore/zizmor-action': { 'v0.10.0': { pinned: true } },
        },
      },
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "extensions": [
          {
            "block": "[Block CSpell]",
            "props": {
              "words": [
                "zizmor",
                "zizmorcore",
              ],
            },
          },
          {
            "block": "[Block GitHub Actions CI]",
            "props": {
              "jobs": [
                {
                  "name": "Zizmor",
                  "steps": [
                    {
                      "name": "Checkout Repository",
                      "uses": "actions/checkout@v7.0.1",
                      "with": {
                        "persist-credentials": false,
                      },
                    },
                    {
                      "name": "Run Zizmor",
                      "uses": "zizmorcore/zizmor-action@v0.10.0",
                      "with": {
                        "advanced-security": false,
                        "annotations": true,
                      },
                    },
                  ],
                },
              ],
            },
          },
        ],
      }
    `);
  });
});
