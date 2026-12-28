import type { OutcomeIssueType } from './issueTypes/schemas.ts';

// Bug and Feature match the issue types GitHub creates by default,
// to avoid unnecessarily changing them.
export const issueTypesData: OutcomeIssueType[] = [
  {
    name: 'Admin',
    description: 'Purely administrative task',
    color: 'purple',
  },
  {
    name: 'Bug',
    description: 'An unexpected problem or behavior',
    color: 'red',
    templates: ['bug'],
  },
  {
    name: 'Chore',
    description: 'Not a user facing change',
    color: 'yellow',
    templates: ['documentation', 'tooling'],
  },
  {
    name: 'Feature',
    description: 'A request, idea, or new functionality',
    color: 'blue',
    templates: ['feature'],
  },
];
