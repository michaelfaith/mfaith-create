import { testBlock, testIntake } from 'bingo-stratum-testers';
import { describe, expect, it, test, vi } from 'vitest';

import { knip } from './knip.ts';
import { optionsBase } from './options.fakes.ts';

vi.mock('../utils/resolveBin.ts', () => ({
  resolveBin: (bin: string) => `path/to/${bin}`,
}));

vi.mock('../data/packageData.ts', () => ({
  getPackageDependencies: (...names: string[]) =>
    Object.fromEntries(names.map((name) => [name, '1.2.3'])),
}));

describe(knip, () => {
  test('without props', () => {
    const creation = testBlock(knip, {
      options: optionsBase,
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "extensions": [
          {
            "block": "[Block Development Docs]",
            "props": {
              "sections": {
                "Linting": {
                  "contents": {
                    "items": [
                      "- \`pnpm knip\` ([knip](https://github.com/webpro/knip)): Detects unused files, dependencies, and code exports",
                    ],
                  },
                },
              },
            },
          },
          {
            "block": "[Block GitHub Actions CI]",
            "props": {
              "jobs": [
                {
                  "name": "Knip",
                  "steps": [
                    {
                      "run": "pnpm build",
                    },
                    {
                      "run": "pnpm knip",
                    },
                    {
                      "run": "pnpm knip --strict",
                    },
                  ],
                },
              ],
            },
          },
          {
            "block": "[Block Package JSON]",
            "props": {
              "properties": {
                "devDependencies": {
                  "knip": "1.2.3",
                },
              },
            },
          },
          {
            "block": "[Block Remove Files]",
            "props": {
              "files": [
                ".ts-prunerc*",
              ],
            },
          },
          {
            "block": "[Block VS Code]",
            "props": {
              "extensions": [
                "webpro.vscode-knip",
              ],
            },
          },
        ],
        "files": {
          "knip.config.ts": "import type { KnipConfiguration } from 'knip';

      const config: KnipConfiguration = {"ignoreExportsUsedInFile":{"interface":true,"type":true},"treatConfigHintsAsErrors":true};

      export default config;
      ",
        },
      }
    `);
  });

  test('with props', () => {
    const creation = testBlock(knip, {
      props: {
        entry: ['src/index.ts'],
        ignoreDependencies: ['abc', 'def'],
        project: ['!src/blocks/options.fakes.ts!', 'src/**/*.ts!', '!src/**/*.tests..ts!'],
      },
      options: optionsBase,
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "extensions": [
          {
            "block": "[Block Development Docs]",
            "props": {
              "sections": {
                "Linting": {
                  "contents": {
                    "items": [
                      "- \`pnpm knip\` ([knip](https://github.com/webpro/knip)): Detects unused files, dependencies, and code exports",
                    ],
                  },
                },
              },
            },
          },
          {
            "block": "[Block GitHub Actions CI]",
            "props": {
              "jobs": [
                {
                  "name": "Knip",
                  "steps": [
                    {
                      "run": "pnpm build",
                    },
                    {
                      "run": "pnpm knip",
                    },
                    {
                      "run": "pnpm knip --strict",
                    },
                  ],
                },
              ],
            },
          },
          {
            "block": "[Block Package JSON]",
            "props": {
              "properties": {
                "devDependencies": {
                  "knip": "1.2.3",
                },
              },
            },
          },
          {
            "block": "[Block Remove Files]",
            "props": {
              "files": [
                ".ts-prunerc*",
              ],
            },
          },
          {
            "block": "[Block VS Code]",
            "props": {
              "extensions": [
                "webpro.vscode-knip",
              ],
            },
          },
        ],
        "files": {
          "knip.config.ts": "import type { KnipConfiguration } from 'knip';

      const config: KnipConfiguration = {"entry":["src/index.ts"],"ignoreDependencies":["abc","def"],"ignoreExportsUsedInFile":{"interface":true,"type":true},"project":["src/**/*.ts!","!src/**/*.tests..ts!","!src/blocks/options.fakes.ts!"],"treatConfigHintsAsErrors":true};

      export default config;
      ",
        },
      }
    `);
  });

  test('transition mode', () => {
    const creation = testBlock(knip, {
      mode: 'transition',
      options: optionsBase,
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "extensions": [
          {
            "block": "[Block Development Docs]",
            "props": {
              "sections": {
                "Linting": {
                  "contents": {
                    "items": [
                      "- \`pnpm knip\` ([knip](https://github.com/webpro/knip)): Detects unused files, dependencies, and code exports",
                    ],
                  },
                },
              },
            },
          },
          {
            "block": "[Block GitHub Actions CI]",
            "props": {
              "jobs": [
                {
                  "name": "Knip",
                  "steps": [
                    {
                      "run": "pnpm build",
                    },
                    {
                      "run": "pnpm knip",
                    },
                    {
                      "run": "pnpm knip --strict",
                    },
                  ],
                },
              ],
            },
          },
          {
            "block": "[Block Package JSON]",
            "props": {
              "properties": {
                "devDependencies": {
                  "knip": "1.2.3",
                },
              },
            },
          },
          {
            "block": "[Block Remove Files]",
            "props": {
              "files": [
                ".ts-prunerc*",
                ".knip*",
                "knip.{c,j,m}*",
                "knip.json*",
              ],
            },
          },
          {
            "block": "[Block VS Code]",
            "props": {
              "extensions": [
                "webpro.vscode-knip",
              ],
            },
          },
          {
            "block": "[Block Remove Workflows]",
            "props": {
              "workflows": [
                "knip",
                "lint-knip",
              ],
            },
          },
        ],
        "files": {
          "knip.config.ts": "import type { KnipConfiguration } from 'knip';

      const config: KnipConfiguration = {"ignoreExportsUsedInFile":{"interface":true,"type":true},"treatConfigHintsAsErrors":true};

      export default config;
      ",
        },
      }
    `);
  });

  describe('intake', () => {
    it('returns undefined when knip.config.ts and knip.json do not exist', () => {
      const actual = testIntake(knip, {
        files: {},
      });

      expect(actual).toBeUndefined();
    });

    it('returns undefined when knip.config.ts exists and does not contain ignoreDependencies', () => {
      const actual = testIntake(knip, {
        files: {
          'knip.config.ts': [`export default { other: true };`],
        },
      });

      expect(actual).toBeUndefined();
    });

    it('returns ignoreDependencies when knip.config.ts exists and contains ignoreDependencies', () => {
      const ignoreDependencies = ['a', 'b', 'c'];

      const actual = testIntake(knip, {
        files: {
          'knip.config.ts': [
            `export default { ignoreDependencies: ${JSON.stringify(ignoreDependencies)} };`,
          ],
        },
      });

      expect(actual).toEqual({ ignoreDependencies });
    });

    it('returns ignoreDependencies when knip.config.ts exists and contains ignoreDependencies with config variable', () => {
      const ignoreDependencies = ['a', 'b', 'c'];

      const actual = testIntake(knip, {
        files: {
          'knip.config.ts': [
            `import type { KnipConfig } from 'knip';

const config: KnipConfig = { ignoreDependencies: ${JSON.stringify(ignoreDependencies)} };

export default config;`,
          ],
        },
      });

      expect(actual).toEqual({ ignoreDependencies });
    });

    it('returns undefined when knip.json exists and does not contain ignoreDependencies', () => {
      const actual = testIntake(knip, {
        files: {
          'knip.json': [JSON.stringify({ other: true })],
        },
      });

      expect(actual).toBeUndefined();
    });

    it('returns ignoreDependencies when knip.json exists and contains ignoreDependencies', () => {
      const ignoreDependencies = ['a', 'b', 'c'];

      const actual = testIntake(knip, {
        files: {
          'knip.json': [JSON.stringify({ ignoreDependencies })],
        },
      });

      expect(actual).toEqual({ ignoreDependencies });
    });
  });
});
