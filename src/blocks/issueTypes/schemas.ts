import { z } from 'zod';

import { type IssueTypeColor, issueTypeColorSchema } from '../../Options.ts';

export const outcomeIssueTypeSchema: z.ZodType<OutcomeIssueType> = z.object({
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
