import { normalize } from 'verkit';
import type * as Verkit from 'verkit';
import { describe, expect, it, vi } from 'vitest';

import { resolveUses } from './resolveUses.ts';

vi.mock('verkit', async (importOriginal) => {
  const actual = await importOriginal<typeof Verkit>();

  return {
    ...actual,
    normalize: vi.fn(actual.normalize),
  };
});

describe(resolveUses, () => {
  it('uses the fallback when a coerced version cannot be normalized', () => {
    vi.mocked(normalize).mockImplementationOnce(() => null);

    const actual = resolveUses('test-action', 'v0.5.0', {
      'test-action': {
        'v1.0.0': {
          pinned: true,
        },
      },
    });

    expect(actual).toBe('test-action@v0.5.0');
  });

  it('returns action@version when workflowsVersions is undefined', () => {
    const actual = resolveUses('test-action', 'v1.2.3');

    expect(actual).toBe('test-action@v1.2.3');
  });

  it('returns action@version when workflowsVersions does not contain the action', () => {
    const actual = resolveUses('test-action', 'v1.2.3', { other: {} });

    expect(actual).toBe('test-action@v1.2.3');
  });

  it('uses the provided version when it is greater than all the action versions in workflowsVersions', () => {
    const actual = resolveUses('test-action', 'v1.2.3', {
      'test-action': {
        'v0.1.2': {
          pinned: true,
        },
        'v1.1.4': {
          pinned: true,
        },
      },
    });

    expect(actual).toBe('test-action@v1.2.3');
  });

  it('prefers a provided valid semver version when an action also has a non-semver tag', () => {
    const actual = resolveUses('test-action', 'v1.2.3', {
      'test-action': {
        main: {
          pinned: true,
        },
      },
    });

    expect(actual).toBe('test-action@v1.2.3');
  });

  it("prefers an action's semver tag when the provided version is a non-semver tag", () => {
    const actual = resolveUses('test-action', 'main', {
      'test-action': {
        'v1.2.3': {
          pinned: true,
        },
      },
    });

    expect(actual).toBe('test-action@v1.2.3');
  });

  it('uses the greatest version when the provided version is not bigger than all the action versions in workflowsVersions', () => {
    const actual = resolveUses('test-action', 'v1.2.3', {
      'test-action': {
        'v0.1.2': {
          pinned: true,
        },
        'v1.3.5': {
          pinned: true,
        },
      },
    });

    expect(actual).toBe('test-action@v1.3.5');
  });

  it('uses the greatest version by default when it contains a hash', () => {
    const actual = resolveUses('test-action', 'v1.2.3', {
      'test-action': {
        'v0.1.2': {
          pinned: true,
        },
        'v1.3.5': {
          hash: 'abc',
          pinned: true,
        },
      },
    });

    expect(actual).toBe('test-action@v1.3.5');
  });

  it('uses the fallback hash when workflowsVersions does not contain the action', () => {
    const actual = resolveUses('test-action', 'v1.2.3', {}, 'def');

    expect(actual).toBe('test-action@def # v1.2.3');
  });

  it('uses the fallback hash when the provided version is the greatest', () => {
    const actual = resolveUses(
      'test-action',
      'v1.2.3',
      { 'test-action': { v1: { hash: 'abc' } } },
      'def',
    );

    expect(actual).toBe('test-action@def # v1.2.3');
  });

  it('uses a hash when a fallback hash is provided and the greatest version contains a hash', () => {
    const actual = resolveUses(
      'test-action',
      'v1.2.3',
      {
        'test-action': {
          'v0.1.2': {
            pinned: true,
          },
          'v1.3.5': {
            hash: 'abc',
            pinned: true,
          },
        },
      },
      'def',
    );

    expect(actual).toBe('test-action@abc # v1.3.5');
  });

  it('uses the greatest version when a fallback hash is provided but it has no hash', () => {
    const actual = resolveUses(
      'test-action',
      'v1.2.3',
      {
        'test-action': {
          'v1.3.5': {
            pinned: true,
          },
        },
      },
      'def',
    );

    expect(actual).toBe('test-action@v1.3.5');
  });
});
