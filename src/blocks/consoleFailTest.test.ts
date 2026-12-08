import { testBlock } from 'bingo-stratum-testers';
import { describe, expect, test, vi } from 'vitest';

import { consoleFailTest } from './consoleFailTest.ts';
import { optionsBase } from './options.fakes.ts';

vi.mock('../data/packageData.ts', () => ({
  getPackageDependencies: (...names: string[]) =>
    Object.fromEntries(names.map((name) => [name, '1.2.3'])),
}));

describe(consoleFailTest, () => {
  test('production', () => {
    const creation = testBlock(consoleFailTest, {
      options: optionsBase,
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "extensions": [
          {
            "block": "[Block Package JSON]",
            "props": {
              "properties": {
                "devDependencies": {
                  "console-fail-test": "1.2.3",
                },
              },
            },
          },
          {
            "block": "[Block Vitest]",
            "props": {
              "setupFiles": [
                "console-fail-test/setup",
              ],
            },
          },
        ],
      }
    `);
  });
});
