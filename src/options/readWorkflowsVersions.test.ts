import { inputFromFiles } from 'input-from-file';
import { describe, expect, it, vi } from 'vitest';

import { readWorkflowsVersions } from './readWorkflowsVersions.ts';

describe(readWorkflowsVersions, () => {
  it('collects pinned versions and commented hashes from action and workflow files', async () => {
    const take = vi
      .fn()
      .mockResolvedValueOnce([
        `steps:
  - uses: actions/checkout@v4
  - uses: pnpm/setup@731dfb6463bbd11c11fd0ee11fe00ed0e36d48a1 # v3.2.0
  - uses: owner/commented@aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa # v1.0.0
  - uses: owner/commented@bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb # v1.0.0
  - uses: owner/duplicate@v1
  - uses: owner/duplicate@v1`,
      ])
      .mockResolvedValueOnce([
        `steps:
  - uses: actions/setup-node@v4
  - uses: owner/commented@cccccccccccccccccccccccccccccccccccccccc # v2.0.0
  - uses: owner/duplicate@v2
  - uses: owner/duplicate@v2
  - uses: local-action
  - uses: ./local/action@v1`,
      ]);

    const actual = await readWorkflowsVersions(take);

    expect(take).toHaveBeenNthCalledWith(1, inputFromFiles, {
      globPatterns: ['.github/actions/**/*.yml', '.github/actions/**/*.yaml'],
    });
    expect(take).toHaveBeenNthCalledWith(2, inputFromFiles, {
      globPatterns: ['.github/workflows/**/*.yml', '.github/workflows/**/*.yaml'],
    });
    expect(actual).toEqual({
      'actions/checkout': { v4: { pinned: true } },
      'actions/setup-node': { v4: { pinned: true } },
      'pnpm/setup': {
        'v3.2.0': { hash: '731dfb6463bbd11c11fd0ee11fe00ed0e36d48a1' },
      },
      'owner/commented': {
        'v1.0.0': { hash: 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb' },
        'v2.0.0': { hash: 'cccccccccccccccccccccccccccccccccccccccc' },
      },
      'owner/duplicate': {
        v1: { pinned: true },
        v2: { pinned: true },
      },
    });
  });

  it('returns an empty result when neither read returns an array', async () => {
    const take = vi.fn().mockResolvedValueOnce(undefined).mockResolvedValueOnce({});

    const actual = await readWorkflowsVersions(take);

    expect(actual).toEqual({});
    expect(take).toHaveBeenCalledTimes(2);
  });

  it('returns an empty result when reading action files throws', async () => {
    const take = vi.fn().mockRejectedValueOnce(new Error('Action files unavailable'));

    const actual = await readWorkflowsVersions(take);

    expect(actual).toEqual({});
    expect(take).toHaveBeenCalledTimes(1);
  });

  it('returns an empty result when reading workflow files throws', async () => {
    const take = vi
      .fn()
      .mockResolvedValueOnce(['steps:\n  - uses: actions/checkout@v4'])
      .mockRejectedValueOnce(new Error('Workflow files unavailable'));

    const actual = await readWorkflowsVersions(take);

    expect(actual).toEqual({});
    expect(take).toHaveBeenCalledTimes(2);
  });
});
