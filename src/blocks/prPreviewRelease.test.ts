import { testBlock } from 'bingo-stratum-testers';
import { describe, expect, test, vi } from 'vitest';

import { prPreviewRelease } from './prPreviewRelease.ts';

vi.mock('../data/packageData.ts', () => ({
  getPackageDependencies: (...names: string[]) =>
    Object.fromEntries(names.map((name) => [name, '1.2.3'])),
}));

describe(prPreviewRelease, () => {
  test('without props', () => {
    const creation = testBlock(prPreviewRelease, {});

    expect(creation).toMatchInlineSnapshot(`
      {
        "extensions": [
          {
            "block": "[Block GitHub Apps]",
            "props": {
              "apps": [
                {
                  "name": "pkg-pr-new",
                  "url": "https://github.com/apps/pkg-pr-new",
                },
              ],
            },
          },
          {
            "block": "[Block Package JSON]",
            "props": {
              "properties": {
                "devDependencies": {
                  "pkg-pr-new": "1.2.3",
                },
              },
            },
          },
        ],
        "files": {
          ".github": {
            "workflows": {
              "publish-preview.yml": "name: Publish Preview

      on:
        pull_request: ~
        push:
          branches:
            - main

      permissions: {}

      jobs:
        publish:
          name: Publish Preview Package
          if: github.event.repository.fork != true
          runs-on: ubuntu-latest
          permissions:
            contents: read
          steps:
            - uses: $/.github/actions/setup
            - name: Publish
              run: pnpm pkg-pr-new publish --pnpm --packageManager=pnpm --commentWithDev --commentWithSha # zizmor: ignore[use-trusted-publishing] pkg-pr-new publishes previews to pkg.pr.new, not the npm registry.
      ",
            },
          },
        },
      }
    `);
  });

  test('with props', () => {
    const creation = testBlock(prPreviewRelease, {
      props: {
        builders: [
          {
            order: 1,
            run: 'one',
          },
          {
            order: 0,
            run: 'zero',
          },
          {
            order: 2,
            run: 'two',
          },
        ],
      },
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "extensions": [
          {
            "block": "[Block GitHub Apps]",
            "props": {
              "apps": [
                {
                  "name": "pkg-pr-new",
                  "url": "https://github.com/apps/pkg-pr-new",
                },
              ],
            },
          },
          {
            "block": "[Block Package JSON]",
            "props": {
              "properties": {
                "devDependencies": {
                  "pkg-pr-new": "1.2.3",
                },
              },
            },
          },
        ],
        "files": {
          ".github": {
            "workflows": {
              "publish-preview.yml": "name: Publish Preview

      on:
        pull_request: ~
        push:
          branches:
            - main

      permissions: {}

      jobs:
        publish:
          name: Publish Preview Package
          if: github.event.repository.fork != true
          runs-on: ubuntu-latest
          permissions:
            contents: read
          steps:
            - uses: $/.github/actions/setup
            - name: Build
              run: zero
            - name: Build
              run: one
            - name: Build
              run: two
            - name: Publish
              run: pnpm pkg-pr-new publish --pnpm --packageManager=pnpm --commentWithDev --commentWithSha # zizmor: ignore[use-trusted-publishing] pkg-pr-new publishes previews to pkg.pr.new, not the npm registry.
      ",
            },
          },
        },
      }
    `);
  });
});
