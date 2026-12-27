import type { CreatedOctokitRequest } from 'bingo-requests';
import { z } from 'zod';

import { base } from '../base.ts';
import { type IssueType, type IssueTypeColor, issueTypeColorSchema } from '../Options.ts';
import type { BlockWithProps } from './Block.ts';
import { organizationIssueTypesData } from './organizationIssueTypes.data.ts';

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

export interface OrganizationIssueTypesProps {
  issueTypes?: OutcomeIssueType[] | undefined;
}

export const organizationIssueTypes: BlockWithProps<OrganizationIssueTypesProps> = base.createBlock(
  {
    about: {
      name: 'Organization Issue Types',
      description: 'Create and update the issue types of the GitHub organization.',
    },
    props: {
      issueTypes: z.array(outcomeIssueTypeSchema).optional(),
    },
    produce({ options, props }) {
      const { existingIssueTypes, owner } = options;

      // Issue types only exist on organizations. They can't be read when the owner is a user,
      // or when they're otherwise inaccessible, so there's nothing that can safely be changed.
      if (!existingIssueTypes) {
        return {};
      }

      const existingByName = new Map(
        existingIssueTypes.map((issueType) => [issueType.name.toLowerCase(), issueType]),
      );
      const outcomes = mergeByName([...organizationIssueTypesData, ...(props.issueTypes ?? [])]);

      // Existing issue types that aren't in the outcomes are intentionally left alone:
      // they're shared by every repository in the organization.
      return {
        requests: outcomes.flatMap((outcome) =>
          createIssueTypeRequests(owner, outcome, existingByName.get(outcome.name.toLowerCase())),
        ),
      };
    },
  },
);

function createIssueTypeRequests(
  org: string,
  outcome: OutcomeIssueType,
  existing: IssueType | undefined,
): CreatedOctokitRequest[] {
  // Any property that isn't specified keeps its existing value
  const parameters = {
    color: outcome.color ?? existing?.color,
    description: outcome.description ?? existing?.description,
    is_enabled: outcome.isEnabled ?? existing?.isEnabled ?? true,
    name: outcome.name,
    org,
  };

  if (!existing) {
    return [
      {
        endpoint: 'POST /orgs/{org}/issue-types',
        id: `create issue type '${outcome.name}'`,
        parameters,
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
      endpoint: 'PUT /orgs/{org}/issue-types/{issue_type_id}',
      id: `update issue type '${existing.name}'`,
      parameters: { ...parameters, issue_type_id: existing.id },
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
