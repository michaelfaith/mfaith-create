import z from 'zod';

import { base } from '../base.ts';
import { isPlainObject } from '../utils/isPlainObject.ts';
import type { BlockWithProps } from './Block.ts';
import { formatYaml } from './files/formatYaml.ts';
import { intakeDirectoryOfYamlFiles } from './intake/intakeDirectoryOfYamlFiles.ts';
import { removeFiles } from './removeFiles.ts';

const issueTemplateKinds = ['bug', 'documentation', 'feature', 'tooling'] as const;

export type IssueTemplateKind = (typeof issueTemplateKinds)[number];

const issueTemplateTypesSchema: z.ZodType<IssueTemplateTypes> = z
  .object({
    bug: z.string(),
    documentation: z.string(),
    feature: z.string(),
    tooling: z.string(),
  })
  .partial();
export type IssueTemplateTypes = Partial<Record<IssueTemplateKind, string>>;
export interface GithubIssueTemplateProps {
  types?: IssueTemplateTypes | undefined;
}

export const githubIssueTemplates: BlockWithProps<GithubIssueTemplateProps> = base.createBlock({
  about: {
    name: 'GitHub Issue Templates',
  },
  props: {
    types: issueTemplateTypesSchema.optional(),
  },
  intake({ files }) {
    const githubDir = files['.github'];
    if (!githubDir || Array.isArray(githubDir)) {
      return undefined;
    }

    const issueTemplateDir = githubDir.ISSUE_TEMPLATE;
    if (!issueTemplateDir || Array.isArray(issueTemplateDir)) {
      return undefined;
    }

    const issueTemplates = intakeDirectoryOfYamlFiles(issueTemplateDir);
    const issueTemplateEntries = Object.entries(issueTemplates);

    // Using the issue template kind array to construct the props, for each kind
    // match an issue template file that includes the kind name (e.g. `01-bug.yml`)
    // and set the `type` from that files loaded object.
    // If no match is found, return `undefined` for that kind.
    return {
      types: Object.fromEntries(
        issueTemplateKinds.map((kind) => {
          const matchedFile = issueTemplateEntries.find(([filePath]) =>
            filePath.includes(kind),
          )?.[1];
          return [kind, isPlainObject(matchedFile) ? matchedFile.type : undefined];
        }),
      ),
    };
  },
  produce({ options, props }) {
    const { types } = props;
    return {
      files: {
        '.github': {
          ISSUE_TEMPLATE: {
            '01-bug.yml': formatYaml({
              name: '🐛 Bug',
              description: 'Report a bug trying to run the code',
              title: '🐛 Bug: <short description of the bug>',
              type: types?.bug ?? 'Bug',
              labels: ['status: in discussion', 'type: bug'],
              body: [
                {
                  type: 'checkboxes',
                  attributes: {
                    description:
                      'If any of these required steps are not taken, we may not be able to review your issue. Help us to help you!',
                    label: 'Bug Report Checklist',
                    options: [
                      {
                        label: 'I have tried restarting my IDE and the issue persists.',
                        required: true,
                      },
                      {
                        label: `I have [searched for related issues](https://github.com/${options.owner}/${options.repository}/issues?q=is%3Aissue) and found none that matched my issue.`,
                        required: true,
                      },
                    ],
                  },
                },
                {
                  type: 'textarea',
                  attributes: {
                    description: 'Describe what happened and what you expected to happen.',
                    label: 'Description',
                  },
                  validations: {
                    required: true,
                  },
                },
                {
                  type: 'input',
                  attributes: {
                    description: 'Version of this package you tried',
                    label: 'Version',
                    placeholder: '1.2.3',
                  },
                  validations: {
                    required: true,
                  },
                },
                {
                  type: 'input',
                  attributes: {
                    description:
                      'If possible, please create a repository that reproduces the issue with the minimal amount of code possible.',
                    label: 'Minimal Reproduction',
                    placeholder: 'https://github.com/user/repo',
                  },
                },
                {
                  type: 'textarea',
                  attributes: {
                    description: "Any additional info you'd like to provide.",
                    label: 'Additional Info',
                  },
                },
              ],
            }),
            '02-documentation.yml': formatYaml({
              name: '📝 Documentation',
              description: 'Report a typo or missing area of documentation',
              title: '📝 Documentation: <short description of the request>',
              type: types?.documentation ?? 'Chore',
              labels: ['area: documentation', 'status: in discussion'],
              body: [
                {
                  type: 'checkboxes',
                  attributes: {
                    description:
                      'If any of these required steps are not taken, we may not be able to review your issue. Help us to help you!',
                    label: 'Documentation Report Checklist',
                    options: [
                      {
                        label: 'I have checked the latest `main` branch of the repository.',
                        required: true,
                      },
                      {
                        label: `I have [searched for related issues](https://github.com/${options.owner}/${options.repository}/issues?q=is%3Aissue) and found none that matched my issue.`,
                        required: true,
                      },
                    ],
                  },
                },
                {
                  type: 'textarea',
                  attributes: {
                    description: 'What would you like to report?',
                    label: 'Overview',
                  },
                  validations: {
                    required: true,
                  },
                },
                {
                  type: 'textarea',
                  attributes: {
                    description: "Any additional info you'd like to provide.",
                    label: 'Additional Info',
                  },
                },
              ],
            }),
            '03-feature.yml': formatYaml({
              name: '🚀 Feature',
              description: 'Request that a new feature be added or an existing feature improved',
              title: '🚀 Feature: <short description of the feature>',
              type: types?.feature ?? 'Feature',
              labels: ['status: in discussion', 'type: feature'],
              body: [
                {
                  type: 'checkboxes',
                  attributes: {
                    description:
                      'If any of these required steps are not taken, we may not be able to review your issue. Help us to help you!',
                    label: 'Feature Request Checklist',
                    options: [
                      {
                        label: `I have [searched for related issues](https://github.com/${options.owner}/${options.repository}/issues?q=is%3Aissue) and found none that matched my issue.`,
                        required: true,
                      },
                    ],
                  },
                },
                {
                  type: 'textarea',
                  attributes: {
                    description: 'What would you like to be able to do?',
                    label: 'Overview',
                  },
                  validations: {
                    required: true,
                  },
                },
                {
                  type: 'textarea',
                  attributes: {
                    description: "Any additional info you'd like to provide.",
                    label: 'Additional Info',
                  },
                },
              ],
            }),
            '04-tooling.yml': formatYaml({
              name: '🛠 Tooling',
              description: 'Report a bug or request an enhancement in repository tooling',
              title: '🛠 Tooling: <short description of the change>',
              type: types?.tooling ?? 'Chore',
              labels: ['area: tooling', 'status: in discussion'],
              body: [
                {
                  type: 'checkboxes',
                  attributes: {
                    description:
                      'If any of these required steps are not taken, we may not be able to review your issue. Help us to help you!',
                    label: 'Tooling Report Checklist',
                    options: [
                      {
                        label: 'I have tried restarting my IDE and the issue persists.',
                        required: true,
                      },
                      {
                        label: 'I have pulled the latest `main` branch of the repository.',
                        required: true,
                      },
                      {
                        label: `I have [searched for related issues](https://github.com/${options.owner}/${options.repository}/issues?q=is%3Aissue) and found none that matched my issue.`,
                        required: true,
                      },
                    ],
                  },
                },
                {
                  type: 'textarea',
                  attributes: {
                    description: 'What tooling changes would you like to make?',
                    label: 'Overview',
                  },
                  validations: {
                    required: true,
                  },
                },
                {
                  type: 'textarea',
                  attributes: {
                    description: "Any additional info you'd like to provide.",
                    label: 'Additional Info',
                  },
                },
              ],
            }),
          },
        },
      },
    };
  },
  transition() {
    return {
      extensions: [
        removeFiles({
          files: [
            '.github/ISSUE_TEMPLATE.md',
            '.github/ISSUE_TEMPLATE/01-bug.yaml',
            '.github/ISSUE_TEMPLATE/02-documentation.yaml',
            '.github/ISSUE_TEMPLATE/03-feature.yaml',
            '.github/ISSUE_TEMPLATE/04-tooling.yaml',
          ],
        }),
      ],
    };
  },
});
