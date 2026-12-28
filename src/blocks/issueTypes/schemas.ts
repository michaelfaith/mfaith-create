import { z } from 'zod';

import { type IssueTypeColor, issueTypeColorSchema } from '../../Options.ts';
import { type IssueTemplateKind, issueTemplateKindSchema } from '../githubIssueTemplates.ts';

export const outcomeIssueTypeSchema: z.ZodType<OutcomeIssueType> = z.object({
  color: issueTypeColorSchema.optional(),
  description: z.string().optional(),
  isEnabled: z.boolean().optional(),
  name: z.string(),
  templates: z.array(issueTemplateKindSchema).optional(),
});
export interface OutcomeIssueType {
  color?: IssueTypeColor | undefined;
  description?: string | undefined;
  isEnabled?: boolean | undefined;
  name: string;
  /** Issue templates that use this issue type. */
  templates?: IssueTemplateKind[] | undefined;
}
