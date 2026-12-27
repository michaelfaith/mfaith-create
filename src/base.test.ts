import { readFile } from 'node:fs/promises';

import { prepareOptions } from 'bingo';
import { describe, expect, test, vi } from 'vitest';

import { base } from './base.ts';
import type { AllContributorsData } from './types.ts';

vi.mock('./options/readEmailFromGit.js', () => ({
  readEmailFromGit: () => Promise.resolve('michaelfaith@users.noreply.github.com'),
}));

vi.mock('./options/readGitDefaults.ts', async () => {
  const { default: gitUrlParse } = await import('git-url-parse');
  return {
    readGitDefaults: () => gitUrlParse('https://github.com/michaelfaith/mfaith-create'),
  };
});

// Check if running in CI and on Windows ('win32')
const isWindowsCI = Boolean(process.env.CI) && process.platform === 'win32';

describe(
  'base',
  () => {
    test('production from mfaith-create', async () => {
      const options = await prepareOptions(base);

      if ('rulesetId' in options) {
        delete options.rulesetId;
      }

      // Only available when the token is allowed to read the owner's issue types
      if ('existingIssueTypes' in options) {
        delete options.existingIssueTypes;
      }

      expect(options).toEqual({
        access: 'public',
        author: 'michael faith',
        contact: {
          bluesky: 'michael.faith',
          email: 'michaelfaith@users.noreply.github.com',
          url: 'https://michael.faith',
        },
        contributors: (
          JSON.parse((await readFile('.all-contributorsrc')).toString()) as AllContributorsData
        ).contributors,
        description: 'A quickstart-friendly repo template with comprehensive, opinionated tooling.',
        devExports: true,
        documentation: {
          development: expect.any(String),
          readme: {
            additional: expect.any(String),
            explainer: [
              `\`@mfaith/create\` is a one-stop-shop solution to set up a new repository with the latest and greatest TypeScript tooling and open source conventions.`,
              `It includes options not just for building and testing but also automated release management, contributor recognition, GitHub repository settings, and more.`,
            ].join('\n'),
            footnotes: undefined,
            usage: expect.any(String),
          },
        },
        emoji: '✨',
        existingLabels: expect.any(Array),
        guide: {
          href: 'https://www.joshuakgoldberg.com/blog/contributing-to-a-create-typescript-app-repository',
          title: 'Contributing to a create-typescript-app Repository',
        },
        node: {
          pinned: expect.any(String),
          supported: expect.any(String),
        },
        owner: 'michaelfaith',
        packageData: expect.any(Object),
        packageName: '@mfaith/create',
        pnpm: expect.any(String),
        repository: 'mfaith-create',
        title: '@mfaith/create',
        version: expect.any(String),
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-require-imports
        words: require('../cspell.json').words,
        workflowsVersions: expect.any(Object),
      });
    });
  },
  isWindowsCI ? 20_000 : 10_000,
);
