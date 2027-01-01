import { testBlock, testIntake } from 'bingo-stratum-testers';
import { dump } from 'js-yaml';
import { describe, expect, it, test } from 'vitest';

import { githubActionsCi } from './githubActionsCi.ts';
import { optionsBase } from './options.fakes.ts';

describe(githubActionsCi, () => {
  test('production', () => {
    const creation = testBlock(githubActionsCi, {
      options: optionsBase,
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "extensions": [
          {
            "block": "[Block Repository Branch Ruleset]",
            "props": {
              "requiredStatusChecks": undefined,
            },
          },
        ],
        "files": {
          ".github": {
            "actions": {
              "setup": {
                "action.yml": "name: Setup

      description: Sets up the repo for a typical CI job

      inputs:
        cache:
          description: Cache the pnpm store
          default: true
          required: false
        install-flags:
          description: Flags to pass to \`pnpm install\`
          required: false
          type: string
        node-version:
          description: Node.js version to use
          default: '24'
          required: false
        skip-checkout:
          description: Skip the checkout step if the repo is already checked out
          default: false
          required: false

      runs:
        steps:
          - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
            if: \${{ inputs.skip-checkout == 'false' }}
            with:
              persist-credentials: false
          - uses: pnpm/setup@731dfb6463bbd11c11fd0ee11fe00ed0e36d48a1 # v3.2.0
            with:
              cache: \${{ inputs.cache }}
              install: \${{ inputs.install-flags == '' }}
              runtime: node@\${{ inputs.node-version }}
          - run: pnpm install $INSTALL_FLAGS
            if: \${{ inputs.install-flags != '' }}
            env:
              INSTALL_FLAGS: \${{ inputs.install-flags }}
            shell: bash
        using: composite
      ",
              },
            },
            "workflows": {
              "ci.yml": undefined,
              "pr-review-requested.yml": "name: PR Review Requested

      on:
        pull_request_target: # zizmor: ignore[dangerous-triggers]
          types:
            - review_requested

      jobs:
        pr_review_requested:
          runs-on: ubuntu-latest
          permissions:
            pull-requests: write
          steps:
            - name: Remove waiting for author label
              run: 'gh issue edit "\${PULL_REQUEST_NUMBER}" --remove-label "status: waiting for author"'
              env:
                GH_TOKEN: \${{ secrets.GITHUB_TOKEN }}
                GH_REPO: \${{ github.repository }}
                PULL_REQUEST_NUMBER: \${{ github.event.pull_request.number }}
            - if: failure()
              run: |
                echo "Don't worry if the previous step failed."
                echo "See https://github.com/actions-ecosystem/action-remove-labels/issues/221."
      ",
            },
          },
        },
      }
    `);
  });

  test('transition mode', () => {
    const creation = testBlock(githubActionsCi, {
      mode: 'transition',
      options: optionsBase,
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "extensions": [
          {
            "block": "[Block Repository Branch Ruleset]",
            "props": {
              "requiredStatusChecks": undefined,
            },
          },
          {
            "block": "[Block Remove Files]",
            "props": {
              "files": [
                ".circleci",
                ".github/actions/setup/action.yaml",
                ".github/workflows/ci.yaml",
                ".github/workflows/pr-review-requested.yaml",
                "travis.{yaml,yml}",
              ],
            },
          },
        ],
        "files": {
          ".github": {
            "actions": {
              "setup": {
                "action.yml": "name: Setup

      description: Sets up the repo for a typical CI job

      inputs:
        cache:
          description: Cache the pnpm store
          default: true
          required: false
        install-flags:
          description: Flags to pass to \`pnpm install\`
          required: false
          type: string
        node-version:
          description: Node.js version to use
          default: '24'
          required: false
        skip-checkout:
          description: Skip the checkout step if the repo is already checked out
          default: false
          required: false

      runs:
        steps:
          - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
            if: \${{ inputs.skip-checkout == 'false' }}
            with:
              persist-credentials: false
          - uses: pnpm/setup@731dfb6463bbd11c11fd0ee11fe00ed0e36d48a1 # v3.2.0
            with:
              cache: \${{ inputs.cache }}
              install: \${{ inputs.install-flags == '' }}
              runtime: node@\${{ inputs.node-version }}
          - run: pnpm install $INSTALL_FLAGS
            if: \${{ inputs.install-flags != '' }}
            env:
              INSTALL_FLAGS: \${{ inputs.install-flags }}
            shell: bash
        using: composite
      ",
              },
            },
            "workflows": {
              "ci.yml": undefined,
              "pr-review-requested.yml": "name: PR Review Requested

      on:
        pull_request_target: # zizmor: ignore[dangerous-triggers]
          types:
            - review_requested

      jobs:
        pr_review_requested:
          runs-on: ubuntu-latest
          permissions:
            pull-requests: write
          steps:
            - name: Remove waiting for author label
              run: 'gh issue edit "\${PULL_REQUEST_NUMBER}" --remove-label "status: waiting for author"'
              env:
                GH_TOKEN: \${{ secrets.GITHUB_TOKEN }}
                GH_REPO: \${{ github.repository }}
                PULL_REQUEST_NUMBER: \${{ github.event.pull_request.number }}
            - if: failure()
              run: |
                echo "Don't worry if the previous step failed."
                echo "See https://github.com/actions-ecosystem/action-remove-labels/issues/221."
      ",
            },
          },
        },
      }
    `);
  });

  test('with props', () => {
    const creation = testBlock(githubActionsCi, {
      props: {
        jobs: [
          {
            name: 'Engines Check',
            steps: [
              {
                uses: '$/.github/actions/setup',
                with: {
                  cache: false,
                  'install-flags': '--prod --ignore-scripts',
                  'strict-engines': true,
                },
              },
            ],
          },
          {
            id: 'test_node',
            name: 'Test (Node.js ${{ matrix.node-version }})',
            strategy: {
              'fail-fast': false,
              matrix: {
                'node-version': ['24.15.0', 24, '26.0.0', 26],
              },
            },
            steps: [
              {
                uses: '$/.github/actions/setup',
                with: {
                  'node-version': '${{ matrix.node-version }}',
                },
              },
              { run: 'pnpm test' },
            ],
          },
          {
            name: 'Validate',
            steps: [
              {
                run: 'pnpm validate',
                if: 'always()',
                with: { VAR_WITH: 'true' },
                env: { VAR_ENV: 'true' },
              },
            ],
          },
        ],
        nodeVersion: 24,
      },
      options: optionsBase,
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "extensions": [
          {
            "block": "[Block Repository Branch Ruleset]",
            "props": {
              "requiredStatusChecks": [
                "Engines Check",
                "Engines Check (Node.js 24.15.0)",
                "Engines Check (Node.js 24)",
                "Engines Check (Node.js 26.0.0)",
                "Engines Check (Node.js 26)",
                "Test (Node.js 24.15.0)",
                "Test (Node.js 24)",
                "Test (Node.js 26.0.0)",
                "Test (Node.js 26)",
                "Validate",
              ],
            },
          },
        ],
        "files": {
          ".github": {
            "actions": {
              "setup": {
                "action.yml": "name: Setup

      description: Sets up the repo for a typical CI job

      inputs:
        cache:
          description: Cache the pnpm store
          default: true
          required: false
        install-flags:
          description: Flags to pass to \`pnpm install\`
          required: false
          type: string
        node-version:
          description: Node.js version to use
          default: '24'
          required: false
        skip-checkout:
          description: Skip the checkout step if the repo is already checked out
          default: false
          required: false

      runs:
        steps:
          - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
            if: \${{ inputs.skip-checkout == 'false' }}
            with:
              persist-credentials: false
          - uses: pnpm/setup@731dfb6463bbd11c11fd0ee11fe00ed0e36d48a1 # v3.2.0
            with:
              cache: \${{ inputs.cache }}
              install: \${{ inputs.install-flags == '' }}
              runtime: node@\${{ inputs.node-version }}
          - run: pnpm install $INSTALL_FLAGS
            if: \${{ inputs.install-flags != '' }}
            env:
              INSTALL_FLAGS: \${{ inputs.install-flags }}
            shell: bash
        using: composite
      ",
              },
            },
            "workflows": {
              "ci.yml": "name: CI

      on:
        pull_request: ~
        push:
          branches:
            - main

      permissions: {}

      jobs:
        engines_check:
          name: Engines Check (Node.js \${{ matrix.node-version }})
          runs-on: ubuntu-latest
          permissions:
            contents: read
          strategy:
            fail-fast: false
            matrix:
              node-version:
                - 24.15.0
                - 24
                - 26.0.0
                - 26
          steps:
            - uses: $/.github/actions/setup
              with:
                cache: false
                install-flags: --prod --engine-strict --ignore-scripts
                node-version: \${{ matrix.node-version }}

        test_node:
          name: Test (Node.js \${{ matrix.node-version }})
          runs-on: ubuntu-latest
          permissions:
            contents: read
          strategy:
            fail-fast: false
            matrix:
              node-version:
                - 24.15.0
                - 24
                - 26.0.0
                - 26
          steps:
            - uses: $/.github/actions/setup
              with:
                node-version: \${{ matrix.node-version }}
            - run: pnpm test

        validate:
          name: Validate
          runs-on: ubuntu-latest
          permissions:
            contents: read
          steps:
            - uses: $/.github/actions/setup
            - run: pnpm validate
              if: always()
              with:
                VAR_WITH: 'true'
              env:
                VAR_ENV: 'true'
      ",
              "pr-review-requested.yml": "name: PR Review Requested

      on:
        pull_request_target: # zizmor: ignore[dangerous-triggers]
          types:
            - review_requested

      jobs:
        pr_review_requested:
          runs-on: ubuntu-latest
          permissions:
            pull-requests: write
          steps:
            - name: Remove waiting for author label
              run: 'gh issue edit "\${PULL_REQUEST_NUMBER}" --remove-label "status: waiting for author"'
              env:
                GH_TOKEN: \${{ secrets.GITHUB_TOKEN }}
                GH_REPO: \${{ github.repository }}
                PULL_REQUEST_NUMBER: \${{ github.event.pull_request.number }}
            - if: failure()
              run: |
                echo "Don't worry if the previous step failed."
                echo "See https://github.com/actions-ecosystem/action-remove-labels/issues/221."
      ",
            },
          },
        },
      }
    `);
  });

  test('with a newer hashed version of an action in options', () => {
    const creation = testBlock(githubActionsCi, {
      options: {
        ...optionsBase,
        workflowsVersions: { 'pnpm/setup': { 'v99.0.0': { hash: 'abc' } } },
      },
    });

    const files = JSON.stringify(creation.files);
    expect(files).toContain('pnpm/setup@abc # v99.0.0');
    expect(files).toMatch(/actions\/checkout@[\da-f]{40} # v/);
  });

  describe('intake', () => {
    it('returns undefined when action.yaml does not exist', () => {
      const actual = testIntake(githubActionsCi, {
        files: {},
      });

      expect(actual).toBeUndefined();
    });

    it('returns undefined when action.yaml contains invalid YAML', () => {
      const actual = testIntake(githubActionsCi, {
        files: {
          '.github': {
            actions: {
              setup: {
                'action.yaml': ['invalid YAML!'],
              },
            },
          },
        },
      });

      expect(actual).toBeUndefined();
    });

    it('returns undefined when action.yaml has no inputs', () => {
      const actual = testIntake(githubActionsCi, {
        files: {
          '.github': {
            actions: {
              setup: {
                'action.yaml': [
                  dump({
                    runs: {
                      steps: [],
                    },
                  }),
                ],
              },
            },
          },
        },
      });

      expect(actual).toBeUndefined();
    });

    it('returns undefined env when action.yaml contains a test action with no node-version in its inputs', () => {
      const actual = testIntake(githubActionsCi, {
        files: {
          '.github': {
            actions: {
              setup: {
                'action.yaml': [
                  dump({
                    inputs: {
                      'some-other-prop': {
                        description: 'Node.js version to use',
                        default: 24,
                        required: false,
                      },
                    },
                  }),
                ],
              },
            },
          },
        },
      });

      expect(actual).toBeUndefined();
    });

    it('returns nodeVersion when action.yaml contains a test action with node-version in its inputs', () => {
      const nodeVersion = '24';

      const actual = testIntake(githubActionsCi, {
        files: {
          '.github': {
            actions: {
              setup: {
                'action.yaml': [
                  dump({
                    inputs: {
                      'node-version': {
                        description: 'Node.js version to use',
                        default: nodeVersion,
                        required: false,
                      },
                    },
                  }),
                ],
              },
            },
          },
        },
      });

      expect(actual).toEqual({ nodeVersion });
    });
  });
});
