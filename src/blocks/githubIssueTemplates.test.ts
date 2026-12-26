import { testBlock, testIntake } from 'bingo-stratum-testers';
import { describe, expect, it, test } from 'vitest';

import { formatYaml } from './files/formatYaml.ts';
import { githubIssueTemplates } from './githubIssueTemplates.ts';
import { optionsBase } from './options.fakes.ts';
import { removeFiles } from './removeFiles.ts';

describe(githubIssueTemplates, () => {
  test('without props', () => {
    const creation = testBlock(githubIssueTemplates, {
      options: optionsBase,
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "files": {
          ".github": {
            "ISSUE_TEMPLATE": {
              "01-bug.yml": "name: 🐛 Bug

      description: Report a bug trying to run the code

      title: '🐛 Bug: <short description of the bug>'

      type: Bug

      labels:
        - 'status: in discussion'
        - 'type: bug'

      body:
        - type: checkboxes
          attributes:
            description: If any of these required steps are not taken, we may not be able to review your issue. Help us to help you!
            label: Bug Report Checklist
            options:
              - label: I have tried restarting my IDE and the issue persists.
                required: true
              - label: I have [searched for related issues](https://github.com/test-owner/test-repository/issues?q=is%3Aissue) and found none that matched my issue.
                required: true
        - type: textarea
          attributes:
            description: Describe what happened and what you expected to happen.
            label: Description
          validations:
            required: true
        - type: input
          attributes:
            description: Version of this package you tried
            label: Version
            placeholder: 1.2.3
          validations:
            required: true
        - type: input
          attributes:
            description: If possible, please create a repository that reproduces the issue with the minimal amount of code possible.
            label: Minimal Reproduction
            placeholder: https://github.com/user/repo
        - type: textarea
          attributes:
            description: Any additional info you'd like to provide.
            label: Additional Info
      ",
              "02-documentation.yml": "name: 📝 Documentation

      description: Report a typo or missing area of documentation

      title: '📝 Documentation: <short description of the request>'

      type: Chore

      labels:
        - 'area: documentation'
        - 'status: in discussion'

      body:
        - type: checkboxes
          attributes:
            description: If any of these required steps are not taken, we may not be able to review your issue. Help us to help you!
            label: Documentation Report Checklist
            options:
              - label: I have checked the latest \`main\` branch of the repository.
                required: true
              - label: I have [searched for related issues](https://github.com/test-owner/test-repository/issues?q=is%3Aissue) and found none that matched my issue.
                required: true
        - type: textarea
          attributes:
            description: What would you like to report?
            label: Overview
          validations:
            required: true
        - type: textarea
          attributes:
            description: Any additional info you'd like to provide.
            label: Additional Info
      ",
              "03-feature.yml": "name: 🚀 Feature

      description: Request that a new feature be added or an existing feature improved

      title: '🚀 Feature: <short description of the feature>'

      type: Feature

      labels:
        - 'status: in discussion'
        - 'type: feature'

      body:
        - type: checkboxes
          attributes:
            description: If any of these required steps are not taken, we may not be able to review your issue. Help us to help you!
            label: Feature Request Checklist
            options:
              - label: I have [searched for related issues](https://github.com/test-owner/test-repository/issues?q=is%3Aissue) and found none that matched my issue.
                required: true
        - type: textarea
          attributes:
            description: What would you like to be able to do?
            label: Overview
          validations:
            required: true
        - type: textarea
          attributes:
            description: Any additional info you'd like to provide.
            label: Additional Info
      ",
              "04-tooling.yml": "name: 🛠 Tooling

      description: Report a bug or request an enhancement in repository tooling

      title: '🛠 Tooling: <short description of the change>'

      type: Chore

      labels:
        - 'area: tooling'
        - 'status: in discussion'

      body:
        - type: checkboxes
          attributes:
            description: If any of these required steps are not taken, we may not be able to review your issue. Help us to help you!
            label: Tooling Report Checklist
            options:
              - label: I have tried restarting my IDE and the issue persists.
                required: true
              - label: I have pulled the latest \`main\` branch of the repository.
                required: true
              - label: I have [searched for related issues](https://github.com/test-owner/test-repository/issues?q=is%3Aissue) and found none that matched my issue.
                required: true
        - type: textarea
          attributes:
            description: What tooling changes would you like to make?
            label: Overview
          validations:
            required: true
        - type: textarea
          attributes:
            description: Any additional info you'd like to provide.
            label: Additional Info
      ",
            },
          },
        },
      }
    `);
  });

  test('with props', () => {
    const creation = testBlock(githubIssueTemplates, {
      options: optionsBase,
      props: {
        types: {
          bug: 'Bug Report',
          documentation: 'Chore',
          feature: 'Feature Request',
          tooling: 'Chore',
        },
      },
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "files": {
          ".github": {
            "ISSUE_TEMPLATE": {
              "01-bug.yml": "name: 🐛 Bug

      description: Report a bug trying to run the code

      title: '🐛 Bug: <short description of the bug>'

      type: Bug Report

      labels:
        - 'status: in discussion'
        - 'type: bug'

      body:
        - type: checkboxes
          attributes:
            description: If any of these required steps are not taken, we may not be able to review your issue. Help us to help you!
            label: Bug Report Checklist
            options:
              - label: I have tried restarting my IDE and the issue persists.
                required: true
              - label: I have [searched for related issues](https://github.com/test-owner/test-repository/issues?q=is%3Aissue) and found none that matched my issue.
                required: true
        - type: textarea
          attributes:
            description: Describe what happened and what you expected to happen.
            label: Description
          validations:
            required: true
        - type: input
          attributes:
            description: Version of this package you tried
            label: Version
            placeholder: 1.2.3
          validations:
            required: true
        - type: input
          attributes:
            description: If possible, please create a repository that reproduces the issue with the minimal amount of code possible.
            label: Minimal Reproduction
            placeholder: https://github.com/user/repo
        - type: textarea
          attributes:
            description: Any additional info you'd like to provide.
            label: Additional Info
      ",
              "02-documentation.yml": "name: 📝 Documentation

      description: Report a typo or missing area of documentation

      title: '📝 Documentation: <short description of the request>'

      type: Chore

      labels:
        - 'area: documentation'
        - 'status: in discussion'

      body:
        - type: checkboxes
          attributes:
            description: If any of these required steps are not taken, we may not be able to review your issue. Help us to help you!
            label: Documentation Report Checklist
            options:
              - label: I have checked the latest \`main\` branch of the repository.
                required: true
              - label: I have [searched for related issues](https://github.com/test-owner/test-repository/issues?q=is%3Aissue) and found none that matched my issue.
                required: true
        - type: textarea
          attributes:
            description: What would you like to report?
            label: Overview
          validations:
            required: true
        - type: textarea
          attributes:
            description: Any additional info you'd like to provide.
            label: Additional Info
      ",
              "03-feature.yml": "name: 🚀 Feature

      description: Request that a new feature be added or an existing feature improved

      title: '🚀 Feature: <short description of the feature>'

      type: Feature Request

      labels:
        - 'status: in discussion'
        - 'type: feature'

      body:
        - type: checkboxes
          attributes:
            description: If any of these required steps are not taken, we may not be able to review your issue. Help us to help you!
            label: Feature Request Checklist
            options:
              - label: I have [searched for related issues](https://github.com/test-owner/test-repository/issues?q=is%3Aissue) and found none that matched my issue.
                required: true
        - type: textarea
          attributes:
            description: What would you like to be able to do?
            label: Overview
          validations:
            required: true
        - type: textarea
          attributes:
            description: Any additional info you'd like to provide.
            label: Additional Info
      ",
              "04-tooling.yml": "name: 🛠 Tooling

      description: Report a bug or request an enhancement in repository tooling

      title: '🛠 Tooling: <short description of the change>'

      type: Chore

      labels:
        - 'area: tooling'
        - 'status: in discussion'

      body:
        - type: checkboxes
          attributes:
            description: If any of these required steps are not taken, we may not be able to review your issue. Help us to help you!
            label: Tooling Report Checklist
            options:
              - label: I have tried restarting my IDE and the issue persists.
                required: true
              - label: I have pulled the latest \`main\` branch of the repository.
                required: true
              - label: I have [searched for related issues](https://github.com/test-owner/test-repository/issues?q=is%3Aissue) and found none that matched my issue.
                required: true
        - type: textarea
          attributes:
            description: What tooling changes would you like to make?
            label: Overview
          validations:
            required: true
        - type: textarea
          attributes:
            description: Any additional info you'd like to provide.
            label: Additional Info
      ",
            },
          },
        },
      }
    `);
  });

  test('transition mode', () => {
    const creation = testBlock(githubIssueTemplates, {
      mode: 'transition',
      options: optionsBase,
    });

    expect(creation.extensions).toContainEqual(
      removeFiles({
        files: [
          '.github/ISSUE_TEMPLATE.md',
          '.github/ISSUE_TEMPLATE/01-bug.yaml',
          '.github/ISSUE_TEMPLATE/02-documentation.yaml',
          '.github/ISSUE_TEMPLATE/03-feature.yaml',
          '.github/ISSUE_TEMPLATE/04-tooling.yaml',
        ],
      }),
    );
  });

  describe('intake', () => {
    it('returns undefined when there is no .github dir', () => {
      const actual = testIntake(githubIssueTemplates, {
        files: {
          '.notGithub': {
            ISSUE_TEMPLATE: {
              '01-bug.yml': [formatYaml({ title: 'Bug', type: 'Bug' })],
            },
          },
        },
        options: optionsBase,
      });

      expect(actual).toBeUndefined();
    });

    it('returns undefined when .github is a file', () => {
      const actual = testIntake(githubIssueTemplates, {
        files: {
          '.github': [`some file`],
        },
        options: optionsBase,
      });

      expect(actual).toBeUndefined();
    });

    it('returns undefined when .github/ISSUE_TEMPLATE is not there', () => {
      const actual = testIntake(githubIssueTemplates, {
        files: {
          '.github': {
            NOT_ISSUE_TEMPLATE: {
              '01-bug.yml': [formatYaml({ title: 'Bug', type: 'Bug' })],
            },
          },
        },
        options: optionsBase,
      });

      expect(actual).toBeUndefined();
    });

    it('returns undefined when .github/ISSUE_TEMPLATE is a file', () => {
      const actual = testIntake(githubIssueTemplates, {
        files: {
          '.github': {
            ISSUE_TEMPLATE: [`some file`],
          },
        },
        options: optionsBase,
      });

      expect(actual).toBeUndefined();
    });

    it('returns nothing when .github/ISSUE_TEMPLATE has no files that match the template kinds', () => {
      const actual = testIntake(githubIssueTemplates, {
        files: {
          '.github': {
            ISSUE_TEMPLATE: {
              '01-template.yml': [formatYaml({ title: 'Bug', type: 'Bug Report' })],
              '02-another-template.yml': [formatYaml({ title: 'Feature', type: 'Feat' })],
            },
          },
        },
        options: optionsBase,
      });

      expect(actual).toEqual({
        types: {
          bug: undefined,
          documentation: undefined,
          feature: undefined,
          tooling: undefined,
        },
      });
    });

    it('returns types when .github/ISSUE_TEMPLATE has files that match kinds', () => {
      const actual = testIntake(githubIssueTemplates, {
        files: {
          '.github': {
            ISSUE_TEMPLATE: {
              'bug.yml': [formatYaml({ title: 'Bug', type: 'Bug' })],
              'documentation.yml': [formatYaml({ title: 'Documentation', type: 'Task' })],
              'feature.yaml': [formatYaml({ title: 'Feature', type: 'Feat' })],
              'tooling.yaml': [formatYaml({ title: 'Tooling', type: 'Chore' })],
            },
          },
        },
        options: optionsBase,
      });

      expect(actual).toEqual({
        types: {
          bug: 'Bug',
          documentation: 'Task',
          feature: 'Feat',
          tooling: 'Chore',
        },
      });
    });

    it('returns some when .github/ISSUE_TEMPLATE has some files that match kinds and some that do not', () => {
      const actual = testIntake(githubIssueTemplates, {
        files: {
          '.github': {
            ISSUE_TEMPLATE: {
              'bug.yml': [formatYaml({ title: 'Bug', type: 'Bug' })],
              'template.yml': [formatYaml({ title: 'Documentation', type: 'Task' })],
              'feature.yaml': [formatYaml({ title: 'Feature', type: 'Feat' })],
              'ci.yaml': [formatYaml({ title: 'Tooling', type: 'Chore' })],
            },
          },
        },
        options: optionsBase,
      });

      expect(actual).toEqual({
        types: {
          bug: 'Bug',
          documentation: undefined,
          feature: 'Feat',
          tooling: undefined,
        },
      });
    });

    it('returns nothing when .github/ISSUE_TEMPLATE has files that match kinds but no types', () => {
      const actual = testIntake(githubIssueTemplates, {
        files: {
          '.github': {
            ISSUE_TEMPLATE: {
              'bug.yml': [formatYaml({ title: 'Bug' })],
              'documentation.yml': [formatYaml({ title: 'Documentation' })],
              'feature.yaml': [formatYaml({ title: 'Feature' })],
              'tooling.yaml': [formatYaml({ title: 'Tooling' })],
            },
          },
        },
        options: optionsBase,
      });

      expect(actual).toEqual({
        types: {
          bug: undefined,
          documentation: undefined,
          feature: undefined,
          tooling: undefined,
        },
      });
    });
  });
});
