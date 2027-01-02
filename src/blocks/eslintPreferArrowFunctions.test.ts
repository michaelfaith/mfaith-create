import { testBlock } from 'bingo-stratum-testers';
import { describe, expect, test } from 'vitest';

import { eslintPreferArrowFunctions } from './eslintPreferArrowFunctions.ts';
import { optionsBase } from './options.fakes.ts';

describe(eslintPreferArrowFunctions, () => {
  test('production', () => {
    const creation = testBlock(eslintPreferArrowFunctions, {
      options: optionsBase,
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "extensions": [
          {
            "block": "[Block ESLint]",
            "props": {
              "extensions": [
                {
                  "extends": [
                    "preferArrowFunctions.configs.all",
                  ],
                  "files": [
                    "**/*.js",
                    "**/*.ts",
                  ],
                },
              ],
              "imports": [
                {
                  "source": "eslint-plugin-prefer-arrow-functions",
                  "specifier": "preferArrowFunctions",
                },
              ],
            },
          },
        ],
      }
    `);
  });
});
