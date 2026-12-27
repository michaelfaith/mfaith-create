import { inputFromOctokit } from 'input-from-octokit';
import { describe, expect, it, vi } from 'vitest';

import { readExistingIssueTypes } from './readExistingIssueTypes.ts';

const owner = 'TestOwner';

const response = [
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
];
const issueTypes = [
  { color: 'red', description: 'Something is broken', id: 1, isEnabled: false, name: 'Bug' },
  { color: undefined, description: undefined, id: 2, isEnabled: true, name: 'Task' },
];

function createTake(responses: Record<string, unknown>) {
  return vi.fn((_input: unknown, props?: Record<string, unknown>) =>
    Promise.resolve(responses[props?.endpoint as string]),
  );
}

describe(readExistingIssueTypes, () => {
  it('returns undefined without sending a request when owner is undefined', async () => {
    const take = vi.fn();

    const actual = await readExistingIssueTypes(take, () => Promise.resolve(undefined));

    expect(actual).toBeUndefined();
    expect(take).not.toHaveBeenCalled();
  });

  it("returns the organization's issue types when the owner is not the authenticated user", async () => {
    const take = createTake({
      'GET /orgs/{org}/issue-types': response,
      'GET /user': { login: 'SomeoneElse' },
    });

    const actual = await readExistingIssueTypes(take, () => Promise.resolve(owner));

    expect(actual).toEqual({ issueTypes, ownerType: 'organization' });
    expect(take).toHaveBeenCalledTimes(2);
    expect(take).toHaveBeenLastCalledWith(inputFromOctokit, {
      endpoint: 'GET /orgs/{org}/issue-types',
      options: { org: owner },
    });
  });

  it("returns the organization's issue types when the authenticated user is unavailable", async () => {
    const take = createTake({ 'GET /orgs/{org}/issue-types': response });

    const actual = await readExistingIssueTypes(take, () => Promise.resolve(owner));

    expect(actual).toEqual({ issueTypes, ownerType: 'organization' });
  });

  it("returns the user's issue types when the owner is the authenticated user", async () => {
    const take = createTake({
      'GET /user': { login: owner.toLowerCase() },
      'GET /user/issue-types': response,
    });

    const actual = await readExistingIssueTypes(take, () => Promise.resolve(owner));

    expect(actual).toEqual({ issueTypes, ownerType: 'user' });
    expect(take).toHaveBeenCalledTimes(2);
    expect(take).toHaveBeenLastCalledWith(inputFromOctokit, { endpoint: 'GET /user/issue-types' });
  });

  it('returns undefined when the owner is a different user', async () => {
    const take = createTake({
      'GET /user': { login: 'SomeoneElse' },
      'GET /user/issue-types': response,
    });

    const actual = await readExistingIssueTypes(take, () => Promise.resolve(owner));

    expect(actual).toBeUndefined();
  });

  it("returns undefined when the user's issue types can't be read", async () => {
    const take = createTake({ 'GET /user': { login: owner } });

    const actual = await readExistingIssueTypes(take, () => Promise.resolve(owner));

    expect(actual).toBeUndefined();
  });

  it('returns no issue types when the owner has none', async () => {
    const take = createTake({ 'GET /orgs/{org}/issue-types': [] });

    const actual = await readExistingIssueTypes(take, () => Promise.resolve(owner));

    expect(actual).toEqual({ issueTypes: [], ownerType: 'organization' });
  });
});
