import { describe, expect, test } from 'vitest';

import { stepSchema } from './schema.ts';

describe('stepSchema', () => {
  test('preserves input key order while validating', () => {
    const steps = [
      {
        name: 'Checkout Repository',
        uses: 'actions/checkout@v7',
        with: {
          'persist-credentials': false,
        },
      },
      {
        name: 'Verify Workflow Lockfile',
        run: 'gh actions-lock --verify',
        env: {
          GH_TOKEN: '${{ github.token }}',
        },
      },
    ];

    const parsed = steps.map((step) => stepSchema.parse(step));

    expect(parsed.map((step) => Object.keys(step))).toEqual(steps.map((step) => Object.keys(step)));
  });

  test('rejects steps without a run or uses property', () => {
    expect(() => stepSchema.parse({ name: 'Invalid Step' })).toThrow();
  });
});
