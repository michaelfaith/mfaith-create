import type { IntakeDirectory } from 'bingo-fs';
import { z } from 'zod';

import { base } from '../base.ts';
import { getPackageDependencies } from '../data/packageData.ts';
import { getNodeMatrixVersions } from '../utils/getNodeMatrixVersions.ts';
import type { BlockWithProps } from './Block.ts';
import { cspell } from './cspell.ts';
import { developmentDocs } from './developmentDocs.ts';
import { eslint } from './eslint.ts';
import { exampleFiles } from './exampleFiles.ts';
import { githubActionsCi } from './githubActionsCi.ts';
import { gitignore } from './gitignore.ts';
import { intakeFileDefineConfig } from './intake/intakeFileDefineConfig.ts';
import { knip } from './knip.ts';
import { oxfmt } from './oxfmt.ts';
import { packageJson } from './packageJson.ts';
import { prettier } from './prettier.ts';
import { removeDependencies } from './removeDependencies.ts';
import { removeFiles } from './removeFiles.ts';
import { removeWorkflows } from './removeWorkflows.ts';
import { vscode } from './vscode.ts';
import {
  type Step,
  stepSchema,
  type WorkflowPermissions,
  workflowPermissionsSchema,
} from './workflows/schema.ts';

const coverageSchema: z.ZodType<Coverage> = z.object({
  exclude: z.array(z.string()).optional(),
  include: z.array(z.string()).optional(),
});
export interface Coverage {
  exclude?: string[] | undefined;
  include?: string[] | undefined;
}

const environmentSchema = z.string();

const excludeSchema = z.array(z.string());

const testSchema = z
  .object({
    coverage: coverageSchema,
    environment: environmentSchema,
    exclude: excludeSchema,
    setupFiles: z.array(z.string()).optional(),
  })
  .partial();

function intakeFromConfig(files: IntakeDirectory) {
  const rawData = intakeFileDefineConfig(files, ['vitest.config.ts']);
  if (typeof rawData?.test !== 'object') {
    return undefined;
  }

  const parsedData = testSchema.safeParse(rawData.test).data;
  if (!parsedData) {
    return undefined;
  }

  return {
    coverage: parsedData.coverage,
    environment: parsedData.environment,
    exclude: parsedData.exclude,
    setupFiles: parsedData.setupFiles,
  };
}

export interface VitestProps {
  actionSteps?: Step[] | undefined;
  coverage?: Coverage | undefined;
  environment?: string | undefined;
  exclude?: string[] | undefined;
  flags?: string[] | undefined;
  permissions?: WorkflowPermissions | undefined;
  setupFiles?: string[] | undefined;
}

export const vitest: BlockWithProps<VitestProps> = base.createBlock({
  about: {
    name: 'Vitest',
  },
  props: {
    actionSteps: z.array(stepSchema).default([]),
    coverage: coverageSchema.default({}),
    environment: environmentSchema.optional(),
    exclude: excludeSchema.default([]),
    flags: z.array(z.string()).default([]),
    permissions: workflowPermissionsSchema.optional(),
    setupFiles: z.array(z.string()).default([]),
  },
  intake({ files, options }) {
    return {
      ...intakeFromConfig(files),
      flags: options.packageData?.scripts?.test?.match(/^vitest (.+)/)?.[1].split(' '),
    };
  },
  produce({ options, props }) {
    const { actionSteps, coverage, environment, exclude, permissions, setupFiles } = props;
    const { node } = options;

    const excludeText = JSON.stringify(Array.from(new Set(['node_modules', ...exclude])).sort());

    const nodeVersions = getNodeMatrixVersions(node.supported);

    const dedupedSetupFiles = Array.from(
      new Set(['console-fail-test/setup', ...setupFiles]),
    ).sort();

    return {
      extensions: [
        cspell({
          ignorePaths: ['coverage'],
        }),
        developmentDocs({
          sections: {
            Testing: {
              contents: `
[Vitest](https://vitest.dev) is used for tests.
You can run it locally on the command line:

\`\`\`shell
pnpm run test
\`\`\`

Add the \`--coverage\` flag to compute test coverage and place reports in the \`coverage/\` directory:

\`\`\`shell
pnpm run test --coverage
\`\`\`

Note that [console-fail-test](https://github.com/JoshuaKGoldberg/console-fail-test) is enabled for all test runs.
Calls to \`console.log\`, \`console.warn\`, and other console methods will cause a test to fail.


		`,
              innerSections: [
                {
                  contents: `
We recommend using the official [Vitest VSCode extension](https://marketplace.visualstudio.com/items?itemName=vitest.explorer) to run and / or debug individual tests (or entire test suites).
`,
                  heading: 'Debugging Tests',
                },
              ],
            },
          },
        }),
        eslint({
          extensions: [
            {
              extends: ['vitest.configs.recommended'],
              files: ['**/*.test.*'],
              rules: [
                {
                  entries: {
                    '@typescript-eslint/no-unsafe-assignment': 'off',
                    '@typescript-eslint/no-unsafe-class-instance-assignment': 'off',
                    'vitest/prefer-describe-function-title': 'error',
                    'vitest/require-top-level-describe': 'error',
                  },
                },
              ],
              settings: {
                vitest: { typecheck: true },
              },
            },
          ],
          ignores: ['coverage', '**/*.snap'],
          imports: [{ source: '@vitest/eslint-plugin', specifier: 'vitest' }],
        }),
        exampleFiles({
          files: {
            'greet.test.ts': `import { describe, expect, it, vi } from 'vitest';

import { greet } from './greet.ts';

const message = 'Yay, testing!';

describe(greet, () => {
	it('logs to the console once when message is provided as a string', () => {
		const logger = vi.spyOn(console, 'log').mockImplementation(() => undefined);

		greet(message);

		expect(logger).toHaveBeenCalledWith(message);
		expect(logger).toHaveBeenCalledTimes(1);
	});

	it('logs to the console once when message is provided as an object', () => {
		const logger = vi.spyOn(console, 'log').mockImplementation(() => undefined);

		greet({ message });

		expect(logger).toHaveBeenCalledWith(message);
		expect(logger).toHaveBeenCalledTimes(1);
	});

	it('logs once when times is not provided in an object', () => {
		const logger = vi.fn();

		greet({ logger, message });

		expect(logger).toHaveBeenCalledWith(message);
		expect(logger).toHaveBeenCalledTimes(1);
	});

	it('logs a specified number of times when times is provided', () => {
		const logger = vi.fn();
		const times = 7;

		greet({ logger, message, times });

		expect(logger).toHaveBeenCalledWith(message);
		expect(logger).toHaveBeenCalledTimes(7);
	});
});
`,
          },
        }),
        gitignore({
          ignores: ['/coverage'],
        }),
        githubActionsCi({
          jobs: [
            {
              id: 'test_node',
              name: 'Test (Node.js ${{ matrix.node-version }})',
              strategy: {
                'fail-fast': false,
                matrix: {
                  'node-version': nodeVersions,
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
              id: 'test_os',
              name: 'Test (${{ matrix.os }})',
              'runs-on': '${{ matrix.os }}',
              ...(permissions ? { permissions } : {}),
              strategy: {
                'fail-fast': false,
                matrix: {
                  os: ['macos-latest', 'ubuntu-latest', 'windows-latest'],
                },
              },
              steps: [
                {
                  run: "pnpm test ${{ matrix.os == 'ubuntu-latest' && '--coverage' || '' }}",
                },
                ...actionSteps,
              ],
            },
          ],
        }),
        knip({
          entry: ['src/**/*.test.*'],
        }),
        packageJson({
          properties: {
            devDependencies: getPackageDependencies(
              '@vitest/coverage-v8',
              '@vitest/eslint-plugin',
              'console-fail-test',
              'vitest',
            ),
            scripts: {
              test: `vitest ${props.flags.join(' ')}`.trim(),
            },
          },
        }),
        oxfmt({
          ignorePatterns: ['/coverage'],
        }),
        prettier({
          ignores: ['/coverage'],
        }),
        vscode({
          debuggers: [
            {
              args: ['run', '${relativeFile}'],
              autoAttachChildProcesses: true,
              console: 'integratedTerminal',
              name: 'Debug Current Test File',
              program: '${workspaceRoot}/node_modules/vitest/vitest.mjs',
              request: 'launch',
              skipFiles: ['<node_internals>/**', '**/node_modules/**'],
              smartStep: true,
              type: 'node',
            },
          ],
          extensions: ['vitest.explorer'],
        }),
      ],
      files: {
        'vitest.config.ts': `import { defineConfig, type ViteUserConfig } from 'vitest/config';

const config: ViteUserConfig = defineConfig({
	test: {
		clearMocks: true,
		coverage: {
			${
        coverage.exclude?.length
          ? `exclude: ${JSON.stringify(coverage.exclude)},
			`
          : ''
      }include: ${JSON.stringify(coverage.include)},
			reporter: ['html', 'lcov'],
		},${
      environment
        ? `
		environment: '${environment}',`
        : ''
    }
		exclude: [${excludeText.slice(1, excludeText.length - 1)}],
		setupFiles: ${JSON.stringify(dedupedSetupFiles)},
	},
});

export default config;
`,
      },
    };
  },
  transition() {
    return {
      extensions: [
        removeDependencies({
          dependencies: [
            '@vitest/coverage-istanbul',
            'eslint-plugin-jest',
            'eslint-plugin-mocha',
            'eslint-plugin-vitest',
            'jest mocha',
          ],
        }),
        removeFiles({
          files: ['.mocha*', 'jest.config.*', 'vitest.config.{c,j,m}*'],
        }),
        removeWorkflows({
          workflows: ['test'],
        }),
      ],
    };
  },
});
