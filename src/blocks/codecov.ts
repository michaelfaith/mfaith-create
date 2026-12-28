import { base } from '../base.ts';
import type { BlockWithoutProps } from './Block.ts';
import { githubApps } from './githubApps.ts';
import { readme } from './readme.ts';
import { removeFiles } from './removeFiles.ts';
import { vitest } from './vitest.ts';
import { resolveUses } from './workflows/resolveUses.ts';

export const codecov: BlockWithoutProps = base.createBlock({
  about: {
    name: 'Codecov',
    description:
      'Uploads test coverage to Codecov from CI and adds a coverage badge to the README.md.',
  },
  produce({ options }) {
    const actionStep = {
      uses: resolveUses('codecov/codecov-action', 'v7', options.workflowsVersions),
      if: `success() && (matrix.os == 'ubuntu-latest')`,
      with: {
        fail_ci_if_error: true,
        use_oidc: true,
      },
    };

    return {
      extensions: [
        githubApps({
          apps: [
            {
              name: 'Codecov',
              url: 'https://github.com/apps/codecov',
            },
          ],
        }),
        readme({
          badges: [
            {
              alt: 'Test coverage',
              href: `https://codecov.io/gh/${options.owner}/${options.repository}`,
              src: `https://img.shields.io/codecov/c/github/${options.owner}/${options.repository}?label=test%20coverage`,
            },
          ],
        }),
        vitest({
          actionSteps: [actionStep],
          permissions: {
            'id-token': 'write',
          },
        }),
      ],
    };
  },
  transition() {
    return {
      extensions: [
        removeFiles({
          files: ['.github/codecov.{yaml,yml}', 'codecov.{yaml,yml}'],
        }),
      ],
    };
  },
});
