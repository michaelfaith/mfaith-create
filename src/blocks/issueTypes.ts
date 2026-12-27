import type { CreatedOctokitRequest } from 'bingo-requests';
import { z } from 'zod';

import { base } from '../base.ts';
import {
  type ExistingIssueTypes,
  type IssueType,
  type IssueTypeColor,
  issueTypeColorSchema,
} from '../Options.ts';
import type { BlockWithProps } from './Block.ts';
import { issueTypesData } from './issueTypes.data.ts';

const outcomeIssueTypeSchema: z.ZodType<OutcomeIssueType> = z.object({
  color: issueTypeColorSchema.optional(),
  description: z.string().optional(),
  isEnabled: z.boolean().optional(),
  name: z.string(),
});
export interface OutcomeIssueType {
  color?: IssueTypeColor | undefined;
  description?: string | undefined;
  isEnabled?: boolean | undefined;
  name: string;
}

export interface IssueTypesProps {
  issueTypes?: OutcomeIssueType[] | undefined;
}

export const issueTypes: BlockWithProps<IssueTypesProps> = base.createBlock({
  about: {
    name: 'Issue Types',
    description:
      'Create and update the issue types of the GitHub organization or user that owns the repository.',
  },
  props: {
    issueTypes: z.array(outcomeIssueTypeSchema).optional(),
  },
  produce({ options, props }) {
    const { existingIssueTypes, owner } = options;

    // If the existing issue types can't be read, such as when the owner is a different user,
    // then there's nothing that can safely be changed.
    if (!existingIssueTypes) {
      return {};
    }

    const existingByName = new Map(
      existingIssueTypes.issueTypes.map((issueType) => [issueType.name.toLowerCase(), issueType]),
    );
    const outcomes = mergeByName([...issueTypesData, ...(props.issueTypes ?? [])]);

    // Existing issue types that aren't in the outcomes are intentionally left alone:
    // they're shared by every repository with the same owner.
    return {
      requests: outcomes.flatMap((outcome) =>
        createIssueTypeRequests(
          owner,
          existingIssueTypes.ownerType,
          outcome,
          existingByName.get(outcome.name.toLowerCase()),
        ),
      ),
    };
  },
});

function createIssueTypeRequests(
  owner: string,
  ownerType: ExistingIssueTypes['ownerType'],
  outcome: OutcomeIssueType,
  existing: IssueType | undefined,
): CreatedOctokitRequest[] {
  // Any property that isn't specified keeps its existing value
  const parameters = {
    color: outcome.color ?? existing?.color,
    description: outcome.description ?? existing?.description,
    is_enabled: outcome.isEnabled ?? existing?.isEnabled ?? true,
    name: outcome.name,
  };

  // The user endpoints always act on the authenticated user, so they don't take an owner.
  // They're also missing from Octokit's endpoint types, so the endpoints need to be asserted.
  const [endpointBase, ownerParameters] =
    ownerType === 'user' ? ['/user/issue-types', {}] : ['/orgs/{org}/issue-types', { org: owner }];

  if (!existing) {
    return [
      {
        endpoint: `POST ${endpointBase}` as CreatedOctokitRequest['endpoint'],
        id: `create issue type '${outcome.name}'`,
        parameters: { ...parameters, ...ownerParameters },
        type: 'octokit',
      },
    ];
  }

  if (
    parameters.color === existing.color &&
    parameters.description === existing.description &&
    parameters.is_enabled === existing.isEnabled &&
    parameters.name === existing.name
  ) {
    return [];
  }

  return [
    {
      endpoint: `PUT ${endpointBase}/{issue_type_id}` as CreatedOctokitRequest['endpoint'],
      id: `update issue type '${existing.name}'`,
      parameters: { ...parameters, ...ownerParameters, issue_type_id: existing.id },
      type: 'octokit',
    },
  ];
}

// Later issue types take precedence over earlier ones with the same name
function mergeByName(issueTypes: OutcomeIssueType[]): OutcomeIssueType[] {
  const byName = new Map<string, OutcomeIssueType>();

  for (const issueType of issueTypes) {
    const key = issueType.name.toLowerCase();
    byName.set(key, { ...byName.get(key), ...issueType });
  }

  return Array.from(byName.values());
}
