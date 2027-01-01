import { testBlock } from 'bingo-stratum-testers';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { mitLicense } from './mitLicense.ts';
import { optionsBase } from './options.fakes.ts';

describe(mitLicense, () => {
  // The license includes the current year, so pin it to keep the snapshot stable
  beforeEach(() => {
    vi.setSystemTime(new Date(2026, 5, 1));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test('production', () => {
    const creation = testBlock(mitLicense, {
      options: optionsBase,
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "extensions": [
          {
            "block": "[Block README.md]",
            "props": {
              "badges": [
                {
                  "alt": "License: MIT",
                  "href": "https://github.com/test-owner/test-repository/blob/main/LICENSE.md",
                  "src": "https://img.shields.io/badge/license-MIT-21bb42.svg",
                },
              ],
            },
          },
          {
            "block": "[Block Package JSON]",
            "props": {
              "properties": {
                "license": "MIT",
              },
            },
          },
        ],
        "files": {
          "LICENSE.md": "# MIT License

      Copyright © 2026 undefined

      Permission is hereby granted, free of charge, to any person obtaining
      a copy of this software and associated documentation files (the
      'Software'), to deal in the Software without restriction, including
      without limitation the rights to use, copy, modify, merge, publish,
      distribute, sublicense, and/or sell copies of the Software, and to
      permit persons to whom the Software is furnished to do so, subject to
      the following conditions:

      The above copyright notice and this permission notice shall be
      included in all copies or substantial portions of the Software.

      THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND,
      EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
      MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
      IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
      CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
      TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
      SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
      ",
        },
      }
    `);
  });
});
