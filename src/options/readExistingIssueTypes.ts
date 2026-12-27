import type { TakeInput } from 'bingo';
import { inputFromOctokit } from 'input-from-octokit';

import type { IssueType, IssueTypeColor } from '../Options.ts';

interface IssueTypeResponse {
  color?: IssueTypeColor | null;
  description?: string | null;
  id: number;
  is_enabled?: boolean;
  name: string;
}

export async function readExistingIssueTypes(
  take: TakeInput,
  getOwner: () => Promise<string | undefined>,
): Promise<IssueType[] | undefined> {
  const owner = await getOwner();

  // The request fails when the owner is a user, rather than an organization
  const issueTypes = owner
    ? ((await take(inputFromOctokit, {
        endpoint: 'GET /orgs/{org}/issue-types',
        options: {
          org: owner,
        },
      })) as IssueTypeResponse[] | undefined)
    : undefined;

  // The issue types API includes more properties than we use
  return issueTypes?.map((issueType) => ({
    color: issueType.color ?? undefined,
    description: issueType.description ?? undefined,
    id: issueType.id,
    isEnabled: issueType.is_enabled ?? true,
    name: issueType.name,
  }));
}
