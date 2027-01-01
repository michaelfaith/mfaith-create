import { base } from '../base.ts';
import { startingOwnerContributions } from '../data/contributions.ts';
import type { Contributor } from '../Options.ts';
import type { BlockWithoutProps } from './Block.ts';
import { cspell } from './cspell.ts';
import { githubApps } from './githubApps.ts';
import { oxfmt } from './oxfmt.ts';
import { CommandPhase } from './phases.ts';
import { prettier } from './prettier.ts';
import { readme } from './readme.ts';
import { removeFiles } from './removeFiles.ts';
import { createSingleJobWorkflow } from './workflows/createSingleJobWorkflow.ts';
import { resolveUses } from './workflows/resolveUses.ts';

export const allContributors: BlockWithoutProps = base.createBlock({
  about: {
    name: 'All Contributors',
    description:
      'Tracks contributions with All Contributors and displays them in a table in the README.md.',
  },
  produce({ options }) {
    const contributions = options.contributors?.length;
    const ownerContributions = Array.from(
      new Set(
        [
          options.contributors?.find(
            (contributor) => contributor.login.toLowerCase() === options.owner.toLowerCase(),
          )?.contributions,
          startingOwnerContributions,
        ]
          .filter(Boolean)
          .flat(),
      ),
    );

    return {
      extensions: [
        cspell({
          ignorePaths: ['.all-contributorsrc'],
        }),
        githubApps({
          apps: [
            {
              name: 'All Contributors',
              url: 'https://github.com/apps/allcontributors',
            },
          ],
        }),
        prettier({
          ignores: ['/.all-contributorsrc'],
        }),
        oxfmt({
          ignorePatterns: ['/.all-contributorsrc'],
        }),
        readme({
          badges: [
            {
              alt: `Contributors: ${contributions}`,
              comments: {
                before: `<!-- prettier-ignore-start -->
\t<!-- ALL-CONTRIBUTORS-BADGE:START - Do not remove or modify this section -->
\t`,
                after: `
<!-- ALL-CONTRIBUTORS-BADGE:END -->
  <!-- prettier-ignore-end -->`,
              },
              href: '#contributors',
              src: `https://img.shields.io/github/all-contributors/${options.owner}/${options.repository}?style=flat-square&color=cba6f7`,
            },
          ],
          sections: options.contributors
            ? [printAllContributorsTable(options.contributors)]
            : undefined,
        }),
      ],
      files: {
        '.all-contributorsrc':
          JSON.stringify(
            {
              badgeTemplate: `	<a href="#contributors" target="_blank"><img alt="Contributors: <%= contributors.length %>" src="https://img.shields.io/github/all-contributors/${options.owner}/${options.repository}?style=flat-square&color=cba6f7" /></a>`,
              commitType: 'docs',
              contributors: options.contributors ?? [],
              contributorsPerLine: 7,
              contributorsSortAlphabetically: true,
              files: ['README.md'],
              projectName: options.repository,
              projectOwner: options.owner,
              repoType: 'github',
              commitConvention: 'angular',
            },
            null,
            2,
          ) + '\n',
        '.github': {
          workflows: {
            'contributors.yml': createSingleJobWorkflow({
              name: 'Contributors',
              on: {
                push: {
                  branches: ['main'],
                },
              },
              job: {
                name: 'New Contributor Check',
                if: 'github.event.repository.fork != true',
                'runs-on': 'ubuntu-slim',
                permissions: {
                  contents: 'read',
                  issues: 'write',
                  'pull-requests': 'write',
                },
                steps: [
                  {
                    uses: resolveUses('actions/checkout', 'v7', options.workflowsVersions),
                    with: { 'fetch-depth': 0, 'persist-credentials': false },
                  },
                  {
                    uses: '$/.github/actions/setup',
                    with: { 'skip-checkout': true },
                  },
                  {
                    uses: resolveUses(
                      'JoshuaKGoldberg/all-contributors-auto-action',
                      'v0.7.0',
                      options.workflowsVersions,
                    ),
                    env: { GITHUB_TOKEN: '${{ secrets.GITHUB_TOKEN }}' },
                  },
                ],
              },
            }),
          },
        },
      },
      scripts: [
        {
          commands: [
            `pnpx @all-contributors/cli@latest add ${options.owner} ${ownerContributions.join(',')}`,
          ],
          phase: CommandPhase.Process,
        },
      ],
    };
  },
  transition() {
    return {
      extensions: [
        removeFiles({
          files: ['.github/workflows/contributors.yml'],
        }),
      ],
    };
  },
});

function printAllContributorsTable(contributors: Contributor[]) {
  return [
    `## Contributors`,
    ``,
    `<!-- spellchecker: disable -->`,
    `<!-- ALL-CONTRIBUTORS-LIST:START - Do not remove or modify this section -->`,
    `<!-- prettier-ignore-start -->`,
    `<!-- markdownlint-disable -->`,
    `<table>`,
    `  <tbody>`,
    `    <tr>`,
    // This intentionally uses the same sort as @all-contributors/cli:
    // https://github.com/all-contributors/cli/blob/ad2f3c0de6521be6e8e736a57e0a31adeb58895d/src/generate/index.js#L92
    ...contributors
      .toSorted((a, b) =>
        (a.name || a.login).localeCompare(b.name || b.login, undefined, {
          sensitivity: 'base',
        }),
      )
      .flatMap((contributor, i) => {
        const row = printContributorCell(contributor);

        return i && i % 7 === 0 ? [`    </tr>`, `    <tr>`, row] : [row];
      }),
    `    </tr>`,
    `  </tbody>`,
    `</table>`,
    ``,
    `<!-- markdownlint-restore -->`,
    `<!-- prettier-ignore-end -->`,
    ``,
    `<!-- ALL-CONTRIBUTORS-LIST:END -->`,
    `<!-- spellchecker: enable -->`,
  ].join('\n');
}

function printContributorCell(contributor: Contributor) {
  return [
    '      <td align="center" valign="top" width="14.28%">',
    `<a href="${contributor.profile}">`,
    `<img src="${contributor.avatar_url}&size=100" width="100px" height="100px" alt="${contributor.name}"/>`,
    '<br />',
    `<sub><b>${contributor.name}</b></sub></a><br />`,
    contributor.contributions
      .map((contribution) => {
        switch (contribution) {
          case 'bug':
            return `<a href="https://github.com/michaelfaith/mfaith-create/issues?q=author%3A${contributor.login}" title="Bug reports">🐛</a>`;
          case 'code':
            return `<a href="https://github.com/michaelfaith/mfaith-create/commits?author=${contributor.login}" title="Code">💻</a>`;
          case 'design':
            return `<a href="#design-${contributor.login}" title="Design">🎨</a>`;
          case 'doc':
            return `<a href="https://github.com/michaelfaith/mfaith-create/commits?author=${contributor.login}" title="Documentation">📖</a>`;
          case 'ideas':
            return `<a href="#ideas-${contributor.login}" title="Ideas, Planning, & Feedback">🤔</a>`;
          case 'infra':
            return `<a href="#infra-${contributor.login}" title="Infrastructure (Hosting, Build-Tools, etc)">🚇</a>`;
          case 'maintenance':
            return `<a href="#maintenance-${contributor.login}" title="Maintenance">🚧</a>`;
          case 'review':
            return `<a href="https://github.com/michaelfaith/mfaith-create/pulls?q=is%3Apr+reviewed-by%3A${contributor.login}" title="Reviewed Pull Requests">👀</a>`;
          case 'test':
            return `<a href="https://github.com/michaelfaith/mfaith-create/commits?author=${contributor.login}" title="Tests">⚠️</a>`;
          case 'tool':
            return `<a href="#tool-${contributor.login}" title="Tools">🔧</a>`;
        }
      })
      .join(' '),
    '</td>',
  ].join('');
}
