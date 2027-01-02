import type { TakeInput } from 'bingo';
import type { CreatedOctokitRequest } from 'bingo-requests';
import { inputFromOctokit } from 'input-from-octokit';

import type { ExistingIssueTypes, IssueTypeColor } from '../Options.ts';

interface IssueTypeResponse {
  color?: IssueTypeColor | null;
  description?: string | null;
  id: number;
  is_enabled?: boolean;
  name: string;
}

export const readExistingIssueTypes = async (
  take: TakeInput,
  getOwner: () => Promise<string | undefined>,
): Promise<ExistingIssueTypes | undefined> => {
  const owner = await getOwner();

  if (!owner) {
    return undefined;
  }

  // The user endpoints only act on the authenticated user, so they can't be used for other owners.
  // For another user, the organization request fails and their issue types are left alone.
  const authenticated = (await take(inputFromOctokit, { endpoint: 'GET /user' })) as
    | undefined
    | { login: string };
  const ownerType =
    authenticated?.login.toLowerCase() === owner.toLowerCase() ? 'user' : 'organization';

  const response = (await take(
    inputFromOctokit,
    ownerType === 'user'
      ? // This endpoint is missing from Octokit's endpoint types, so it needs to be asserted
        { endpoint: 'GET /user/issue-types' as CreatedOctokitRequest['endpoint'] }
      : { endpoint: 'GET /orgs/{org}/issue-types', options: { org: owner } },
  )) as IssueTypeResponse[] | undefined;

  return (
    response && {
      // The issue types API includes more properties than we use
      issueTypes: response.map((issueType) => ({
        color: issueType.color ?? undefined,
        description: issueType.description ?? undefined,
        id: issueType.id,
        isEnabled: issueType.is_enabled ?? true,
        name: issueType.name,
      })),
      ownerType,
    }
  );
};
