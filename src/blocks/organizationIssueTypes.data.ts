import type { OutcomeIssueType } from './organizationIssueTypes.ts';

// Bug and Feature match the issue types GitHub creates by default for organizations,
// to avoid unnecessarily changing them.
export const organizationIssueTypesData: OutcomeIssueType[] = [
  {
    name: 'Admin',
    description: 'Purely administrative task',
    color: 'purple',
  },
  {
    name: 'Bug',
    description: 'An unexpected problem or behavior',
    color: 'red',
  },
  {
    name: 'Chore',
    description: 'Not a user facing change',
    color: 'yellow',
  },
  {
    name: 'Feature',
    description: 'A request, idea, or new functionality',
    color: 'blue',
  },
];
