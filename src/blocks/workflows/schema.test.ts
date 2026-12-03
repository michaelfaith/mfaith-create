import { describe, expect, it } from 'vitest';

import { stepSchema } from './schema.ts';

describe('schema', () => {
  describe('stepSchema', () => {
    it('preserves input key order while validating', () => {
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

      expect(parsed.map((step) => Object.keys(step))).toEqual(
        steps.map((step) => Object.keys(step)),
      );
    });

    it('rejects steps without a run or uses property', () => {
      expect(() => stepSchema.parse({ name: 'Invalid Step' })).toThrow();
    });

    it.each([null, 'not a step', 42, []])('rejects non-object input %j', (value) => {
      expect(() => stepSchema.parse(value)).toThrow();
    });
  });
});
