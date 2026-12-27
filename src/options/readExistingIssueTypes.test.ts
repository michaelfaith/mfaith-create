import { inputFromOctokit } from 'input-from-octokit';
import { describe, expect, it, vi } from 'vitest';

import { readExistingIssueTypes } from './readExistingIssueTypes.ts';

const owner = 'TestOwner';

describe(readExistingIssueTypes, () => {
  it('returns undefined without sending a request when owner is undefined', async () => {
    const take = vi.fn();

    const actual = await readExistingIssueTypes(take, () => Promise.resolve(undefined));

    expect(actual).toBeUndefined();
    expect(take).not.toHaveBeenCalled();
  });

  it('returns undefined when the GET call fails', async () => {
    const take = vi.fn().mockResolvedValueOnce(undefined);

    const actual = await readExistingIssueTypes(take, () => Promise.resolve(owner));

    expect(actual).toBeUndefined();
    expect(take).toHaveBeenCalledWith(inputFromOctokit, {
      endpoint: 'GET /orgs/{org}/issue-types',
      options: { org: owner },
    });
  });

  it('returns an empty array when the organization has no issue types', async () => {
    const take = vi.fn().mockResolvedValueOnce([]);

    const actual = await readExistingIssueTypes(take, () => Promise.resolve(owner));

    expect(actual).toEqual([]);
  });

  it("returns the organization's issue types when the GET call succeeds", async () => {
    const take = vi.fn().mockResolvedValueOnce([
      {
        color: 'red',
        created_at: '2026-01-01T00:00:00Z',
        description: 'Something is broken',
        id: 1,
        is_enabled: false,
        name: 'Bug',
        node_id: 'IT_1',
      },
      { color: null, description: null, id: 2, name: 'Task', node_id: 'IT_2' },
    ]);

    const actual = await readExistingIssueTypes(take, () => Promise.resolve(owner));

    expect(actual).toEqual([
      {
        color: 'red',
        description: 'Something is broken',
        id: 1,
        isEnabled: false,
        name: 'Bug',
      },
      { color: undefined, description: undefined, id: 2, isEnabled: true, name: 'Task' },
    ]);
  });
});
