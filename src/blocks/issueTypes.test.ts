import { testBlock } from 'bingo-stratum-testers';
import { describe, expect, it } from 'vitest';

import type { ExistingIssueTypes, IssueType } from '../Options.ts';
import { issueTypes } from './issueTypes.ts';
import { optionsBase } from './options.fakes.ts';

const existingAdmin: IssueType = {
  color: 'purple',
  description: 'Purely administrative task',
  id: 5,
  isEnabled: true,
  name: 'Admin',
};
const existingBug: IssueType = {
  color: 'red',
  description: 'An unexpected problem or behavior',
  id: 1,
  isEnabled: true,
  name: 'Bug',
};
const existingChore: IssueType = {
  color: 'yellow',
  description: 'Not a user facing change',
  id: 2,
  isEnabled: true,
  name: 'Chore',
};
const existingFeature: IssueType = {
  color: 'blue',
  description: 'A request, idea, or new functionality',
  id: 3,
  isEnabled: true,
  name: 'Feature',
};
const existingDefaults = [existingAdmin, existingBug, existingChore, existingFeature];

function createOptions(
  existingIssueTypes: IssueType[],
  ownerType: ExistingIssueTypes['ownerType'] = 'organization',
) {
  return { ...optionsBase, existingIssueTypes: { issueTypes: existingIssueTypes, ownerType } };
}

describe(issueTypes, () => {
  it('does not send requests when existing issue types are unavailable', () => {
    const creation = testBlock(issueTypes, {
      props: { issueTypes: [{ name: 'Epic' }] },
      options: optionsBase,
    });

    expect(creation).toEqual({});
  });

  it('creates the default issue types when the organization has none', () => {
    const creation = testBlock(issueTypes, {
      options: createOptions([]),
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "requests": [
          {
            "endpoint": "POST /orgs/{org}/issue-types",
            "id": "create issue type 'Admin'",
            "parameters": {
              "color": "purple",
              "description": "Purely administrative task",
              "is_enabled": true,
              "name": "Admin",
              "org": "test-owner",
            },
            "type": "octokit",
          },
          {
            "endpoint": "POST /orgs/{org}/issue-types",
            "id": "create issue type 'Bug'",
            "parameters": {
              "color": "red",
              "description": "An unexpected problem or behavior",
              "is_enabled": true,
              "name": "Bug",
              "org": "test-owner",
            },
            "type": "octokit",
          },
          {
            "endpoint": "POST /orgs/{org}/issue-types",
            "id": "create issue type 'Chore'",
            "parameters": {
              "color": "yellow",
              "description": "Not a user facing change",
              "is_enabled": true,
              "name": "Chore",
              "org": "test-owner",
            },
            "type": "octokit",
          },
          {
            "endpoint": "POST /orgs/{org}/issue-types",
            "id": "create issue type 'Feature'",
            "parameters": {
              "color": "blue",
              "description": "A request, idea, or new functionality",
              "is_enabled": true,
              "name": "Feature",
              "org": "test-owner",
            },
            "type": "octokit",
          },
        ],
      }
    `);
  });

  it('does not send requests when existing issue types match', () => {
    const creation = testBlock(issueTypes, {
      options: createOptions(existingDefaults),
    });

    expect(creation).toEqual({ requests: [] });
  });

  it('leaves existing issue types that are not listed alone', () => {
    const creation = testBlock(issueTypes, {
      options: createOptions([...existingDefaults, { id: 4, isEnabled: true, name: 'Task' }]),
    });

    expect(creation).toEqual({ requests: [] });
  });

  it('only updates the existing issue types that differ', () => {
    const creation = testBlock(issueTypes, {
      options: createOptions([
        existingAdmin,
        { ...existingBug, color: 'pink', name: 'bug' },
        existingChore,
        existingFeature,
      ]),
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "requests": [
          {
            "endpoint": "PUT /orgs/{org}/issue-types/{issue_type_id}",
            "id": "update issue type 'bug'",
            "parameters": {
              "color": "red",
              "description": "An unexpected problem or behavior",
              "is_enabled": true,
              "issue_type_id": 1,
              "name": "Bug",
              "org": "test-owner",
            },
            "type": "octokit",
          },
        ],
      }
    `);
  });

  it('does not send requests when props has an empty list', () => {
    const creation = testBlock(issueTypes, {
      props: { issueTypes: [] },
      options: createOptions([]),
    });

    expect(creation).toEqual({ requests: [] });
  });

  it('uses the issue types from props instead of the defaults', () => {
    const creation = testBlock(issueTypes, {
      props: { issueTypes: [{ color: 'purple', isEnabled: false, name: 'Epic' }] },
      options: createOptions([]),
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "requests": [
          {
            "endpoint": "POST /orgs/{org}/issue-types",
            "id": "create issue type 'Epic'",
            "parameters": {
              "color": "purple",
              "description": undefined,
              "is_enabled": false,
              "name": "Epic",
              "org": "test-owner",
            },
            "type": "octokit",
          },
        ],
      }
    `);
  });

  it('does not fill in unspecified properties from a default with the same name', () => {
    const creation = testBlock(issueTypes, {
      props: { issueTypes: [{ color: 'orange', name: 'Bug' }] },
      options: createOptions([{ ...existingBug, description: 'Custom description' }]),
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "requests": [
          {
            "endpoint": "PUT /orgs/{org}/issue-types/{issue_type_id}",
            "id": "update issue type 'Bug'",
            "parameters": {
              "color": "orange",
              "description": "Custom description",
              "is_enabled": true,
              "issue_type_id": 1,
              "name": "Bug",
              "org": "test-owner",
            },
            "type": "octokit",
          },
        ],
      }
    `);
  });

  it('uses the user endpoints when the owner is a user', () => {
    const creation = testBlock(issueTypes, {
      options: createOptions(
        [existingAdmin, { ...existingBug, color: 'pink' }, existingFeature],
        'user',
      ),
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "requests": [
          {
            "endpoint": "PUT /user/issue-types/{issue_type_id}",
            "id": "update issue type 'Bug'",
            "parameters": {
              "color": "red",
              "description": "An unexpected problem or behavior",
              "is_enabled": true,
              "issue_type_id": 1,
              "name": "Bug",
            },
            "type": "octokit",
          },
          {
            "endpoint": "POST /user/issue-types",
            "id": "create issue type 'Chore'",
            "parameters": {
              "color": "yellow",
              "description": "Not a user facing change",
              "is_enabled": true,
              "name": "Chore",
            },
            "type": "octokit",
          },
        ],
      }
    `);
  });

  it('keeps existing values for properties that are not specified', () => {
    const creation = testBlock(issueTypes, {
      props: { issueTypes: [{ color: 'green', name: 'Epic' }] },
      options: createOptions([
        ...existingDefaults,
        { color: 'gray', description: 'Big work', id: 4, isEnabled: false, name: 'Epic' },
      ]),
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "requests": [
          {
            "endpoint": "PUT /orgs/{org}/issue-types/{issue_type_id}",
            "id": "update issue type 'Epic'",
            "parameters": {
              "color": "green",
              "description": "Big work",
              "is_enabled": false,
              "issue_type_id": 4,
              "name": "Epic",
              "org": "test-owner",
            },
            "type": "octokit",
          },
        ],
      }
    `);
  });

  it('keeps the existing color when it is not specified', () => {
    const creation = testBlock(issueTypes, {
      props: { issueTypes: [{ description: 'Bigger work', name: 'Epic' }] },
      options: createOptions([
        ...existingDefaults,
        { color: 'gray', description: 'Big work', id: 4, isEnabled: true, name: 'Epic' },
      ]),
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "requests": [
          {
            "endpoint": "PUT /orgs/{org}/issue-types/{issue_type_id}",
            "id": "update issue type 'Epic'",
            "parameters": {
              "color": "gray",
              "description": "Bigger work",
              "is_enabled": true,
              "issue_type_id": 4,
              "name": "Epic",
              "org": "test-owner",
            },
            "type": "octokit",
          },
        ],
      }
    `);
  });
});
