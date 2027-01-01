import { testBlock, testIntake } from 'bingo-stratum-testers';
import { describe, expect, it, test } from 'vitest';

import { optionsBase } from './options.fakes.ts';
import { releasePlease } from './releasePlease.ts';
import { removeFiles } from './removeFiles.ts';

describe(releasePlease, () => {
  test('without props', () => {
    const creation = testBlock(releasePlease, { options: optionsBase });

    expect(creation).toMatchInlineSnapshot(`
      {
        "extensions": [
          {
            "block": "[Block CSpell]",
            "props": {
              "words": [
                "apexskier",
                "RELEASEBOT",
                "npmx",
              ],
            },
          },
          {
            "block": "[Block Oxfmt]",
            "props": {
              "ignorePatterns": [
                "/CHANGELOG.md",
              ],
            },
          },
          {
            "block": "[Block Prettier]",
            "props": {
              "ignores": [
                "/CHANGELOG.md",
              ],
            },
          },
          {
            "block": "[Block README.md]",
            "props": {
              "badges": [
                {
                  "alt": "Package version on npmx",
                  "href": "https://npmx.dev/package/test-package-name",
                  "src": "https://npmx.dev/api/registry/badge/version/test-package-name?style=shieldsio",
                },
              ],
            },
          },
          {
            "block": "[Block Repository Labels]",
            "props": {
              "additionalLabels": [
                {
                  "color": "#bfd4f2",
                  "description": "Label used for release PRs that have not yet merged.",
                  "name": "autorelease: pending",
                },
                {
                  "color": "#c2e0c6",
                  "description": "Label used for release PRs that have already merged, and the release has been made.",
                  "name": "autorelease: tagged",
                },
              ],
            },
          },
          {
            "block": "[Block Repository Secrets]",
            "props": {
              "secrets": [
                {
                  "description": "an app Private Key for generating an ephemeral token",
                  "name": "RELEASEBOT_APP_PRIVATE_KEY",
                },
              ],
            },
          },
          {
            "block": "[Block Repository Variables]",
            "props": {
              "variables": [
                {
                  "description": "the client id for an app that generates an ephemeral token",
                  "name": "RELEASEBOT_APP_CLIENT_ID",
                },
              ],
            },
          },
        ],
        "files": {
          ".github": {
            "release-please": {
              "release-please-config.main.json": "{"bump-minor-pre-major":true,"bump-patch-for-minor-pre-major":true,"changelog-sections":[{"type":"feat","section":"🚀 Features","hidden":false},{"type":"fix","section":"🩹 Bug Fixes","hidden":false},{"type":"perf","section":"🏁 Performance Improvements","hidden":false},{"type":"build","hidden":true},{"type":"chore","hidden":true},{"type":"ci","hidden":true},{"type":"docs","hidden":true},{"type":"refactor","hidden":true},{"type":"test","hidden":true}],"include-component-in-tag":false,"initial-version":"0.1.0","release-type":"node","packages":{".":{}}}",
              "release-please-manifest.main.json": "{
        ".": "0.0.0"
      }",
            },
            "workflows": {
              "release.yml": "name: Release

      on:
        push:
          branches:
            - main

      concurrency:
        group: \${{ github.workflow }}

      permissions: {}

      jobs:
        release_please:
          name: Manage Release PR
          if: github.event.repository.fork != true
          runs-on: ubuntu-latest
          permissions:
            contents: read
          outputs:
            releases_created: \${{ steps.release.outputs.releases_created }}
            tag_name: \${{ steps.release.outputs.tag_name }}
          steps:
            - name: Create Token
              id: create_token
              uses: actions/create-github-app-token@v3.2.0
              with:
                client-id: \${{ vars.RELEASEBOT_APP_CLIENT_ID }}
                permission-contents: write
                permission-pull-requests: write
                private-key: \${{ secrets.RELEASEBOT_APP_PRIVATE_KEY }}
            - name: Release Please
              id: release
              uses: googleapis/release-please-action@v5.0.0
              with:
                config-file: .github/release-please/release-please-config.\${{ github.ref_name }}.json
                manifest-file: .github/release-please/release-please-manifest.\${{ github.ref_name }}.json
                target-branch: \${{ github.ref_name }}
                token: \${{ steps.create_token.outputs.token }}

        publish:
          name: Publish Package
          if: \${{ needs.release_please.outputs.releases_created == 'true' }}
          needs: release_please
          runs-on: ubuntu-latest
          permissions:
            contents: read
            id-token: write
          outputs:
            dist_tag: \${{ steps.determine_dist_tag.outputs.dist_tag }}
          steps:
            - uses: $/.github/actions/setup
            - name: Determine dist-tag
              id: determine_dist_tag
              run: |-
                echo "Release tag: $TAG_NAME"

                if [[ "$TAG_NAME" == *"-alpha."* ]]; then
                  DIST_TAG=alpha
                elif [[ "$TAG_NAME" == *"-beta."* ]]; then
                  DIST_TAG=beta
                elif [[ "$TAG_NAME" == *"-rc."* ]]; then
                  DIST_TAG=rc
                elif [[ "$TAG_NAME" == *"-"* ]]; then
                  DIST_TAG=next
                else
                  DIST_TAG=latest
                fi

                echo "dist_tag=$DIST_TAG" >> "$GITHUB_OUTPUT"
              env:
                TAG_NAME: \${{ needs.release_please.outputs.tag_name }}
            - name: Publish
              run: |-
                echo "Publishing to npm with dist-tag '$DIST_TAG'"
                pnpm publish --publish-branch "$BRANCH_NAME" --tag "$DIST_TAG"
              env:
                BRANCH_NAME: \${{ github.ref_name }}
                DIST_TAG: \${{ steps.determine_dist_tag.outputs.dist_tag }}

        post_release:
          name: Post Release Comments
          needs: publish
          runs-on: ubuntu-latest
          permissions:
            issues: write
            pull-requests: write
          steps:
            - uses: actions/checkout@v7
              with:
                fetch-depth: 0
                persist-credentials: false
            - run: echo "npm_version=$(npm pkg get version | tr -d '"')" >> "$GITHUB_ENV"
            - uses: apexskier/github-release-commenter@v1
              with:
                GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}
                comment-template: |-
                  :tada: This is included in version {release_link} :tada:

                  The release is available on:

                  * [GitHub releases](https://github.com/michaelfaith/mfaith-create/releases/tag/{release_tag})
                  * [npm package (@\${{ needs.publish.outputs.dist_tag }} dist-tag)](https://www.npmjs.com/package/@mfaith/create/v/\${{ env.npm_version }})

                  Cheers! 📦🚀
      ",
            },
          },
        },
        "suggestions": [
          "- add test-owner/test-repository and \`release.yml\` as a Trusted Publisher on:
         https://www.npmjs.com/package/test-package-name/access",
        ],
      }
    `);
  });

  test('without props (scoped package name)', () => {
    const creation = testBlock(releasePlease, {
      options: { ...optionsBase, packageName: '@test/create' },
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "extensions": [
          {
            "block": "[Block CSpell]",
            "props": {
              "words": [
                "apexskier",
                "RELEASEBOT",
                "npmx",
              ],
            },
          },
          {
            "block": "[Block Oxfmt]",
            "props": {
              "ignorePatterns": [
                "/CHANGELOG.md",
              ],
            },
          },
          {
            "block": "[Block Prettier]",
            "props": {
              "ignores": [
                "/CHANGELOG.md",
              ],
            },
          },
          {
            "block": "[Block Publish Config]",
            "props": {
              "access": "public",
            },
          },
          {
            "block": "[Block README.md]",
            "props": {
              "badges": [
                {
                  "alt": "Package version on npmx",
                  "href": "https://npmx.dev/package/@test/create",
                  "src": "https://npmx.dev/api/registry/badge/version/@test/create?style=shieldsio",
                },
              ],
            },
          },
          {
            "block": "[Block Repository Labels]",
            "props": {
              "additionalLabels": [
                {
                  "color": "#bfd4f2",
                  "description": "Label used for release PRs that have not yet merged.",
                  "name": "autorelease: pending",
                },
                {
                  "color": "#c2e0c6",
                  "description": "Label used for release PRs that have already merged, and the release has been made.",
                  "name": "autorelease: tagged",
                },
              ],
            },
          },
          {
            "block": "[Block Repository Secrets]",
            "props": {
              "secrets": [
                {
                  "description": "an app Private Key for generating an ephemeral token",
                  "name": "RELEASEBOT_APP_PRIVATE_KEY",
                },
              ],
            },
          },
          {
            "block": "[Block Repository Variables]",
            "props": {
              "variables": [
                {
                  "description": "the client id for an app that generates an ephemeral token",
                  "name": "RELEASEBOT_APP_CLIENT_ID",
                },
              ],
            },
          },
        ],
        "files": {
          ".github": {
            "release-please": {
              "release-please-config.main.json": "{"bump-minor-pre-major":true,"bump-patch-for-minor-pre-major":true,"changelog-sections":[{"type":"feat","section":"🚀 Features","hidden":false},{"type":"fix","section":"🩹 Bug Fixes","hidden":false},{"type":"perf","section":"🏁 Performance Improvements","hidden":false},{"type":"build","hidden":true},{"type":"chore","hidden":true},{"type":"ci","hidden":true},{"type":"docs","hidden":true},{"type":"refactor","hidden":true},{"type":"test","hidden":true}],"include-component-in-tag":false,"initial-version":"0.1.0","release-type":"node","packages":{".":{}}}",
              "release-please-manifest.main.json": "{
        ".": "0.0.0"
      }",
            },
            "workflows": {
              "release.yml": "name: Release

      on:
        push:
          branches:
            - main

      concurrency:
        group: \${{ github.workflow }}

      permissions: {}

      jobs:
        release_please:
          name: Manage Release PR
          if: github.event.repository.fork != true
          runs-on: ubuntu-latest
          permissions:
            contents: read
          outputs:
            releases_created: \${{ steps.release.outputs.releases_created }}
            tag_name: \${{ steps.release.outputs.tag_name }}
          steps:
            - name: Create Token
              id: create_token
              uses: actions/create-github-app-token@v3.2.0
              with:
                client-id: \${{ vars.RELEASEBOT_APP_CLIENT_ID }}
                permission-contents: write
                permission-pull-requests: write
                private-key: \${{ secrets.RELEASEBOT_APP_PRIVATE_KEY }}
            - name: Release Please
              id: release
              uses: googleapis/release-please-action@v5.0.0
              with:
                config-file: .github/release-please/release-please-config.\${{ github.ref_name }}.json
                manifest-file: .github/release-please/release-please-manifest.\${{ github.ref_name }}.json
                target-branch: \${{ github.ref_name }}
                token: \${{ steps.create_token.outputs.token }}

        publish:
          name: Publish Package
          if: \${{ needs.release_please.outputs.releases_created == 'true' }}
          needs: release_please
          runs-on: ubuntu-latest
          permissions:
            contents: read
            id-token: write
          outputs:
            dist_tag: \${{ steps.determine_dist_tag.outputs.dist_tag }}
          steps:
            - uses: $/.github/actions/setup
            - name: Determine dist-tag
              id: determine_dist_tag
              run: |-
                echo "Release tag: $TAG_NAME"

                if [[ "$TAG_NAME" == *"-alpha."* ]]; then
                  DIST_TAG=alpha
                elif [[ "$TAG_NAME" == *"-beta."* ]]; then
                  DIST_TAG=beta
                elif [[ "$TAG_NAME" == *"-rc."* ]]; then
                  DIST_TAG=rc
                elif [[ "$TAG_NAME" == *"-"* ]]; then
                  DIST_TAG=next
                else
                  DIST_TAG=latest
                fi

                echo "dist_tag=$DIST_TAG" >> "$GITHUB_OUTPUT"
              env:
                TAG_NAME: \${{ needs.release_please.outputs.tag_name }}
            - name: Publish
              run: |-
                echo "Publishing to npm with dist-tag '$DIST_TAG'"
                pnpm publish --publish-branch "$BRANCH_NAME" --tag "$DIST_TAG"
              env:
                BRANCH_NAME: \${{ github.ref_name }}
                DIST_TAG: \${{ steps.determine_dist_tag.outputs.dist_tag }}

        post_release:
          name: Post Release Comments
          needs: publish
          runs-on: ubuntu-latest
          permissions:
            issues: write
            pull-requests: write
          steps:
            - uses: actions/checkout@v7
              with:
                fetch-depth: 0
                persist-credentials: false
            - run: echo "npm_version=$(npm pkg get version | tr -d '"')" >> "$GITHUB_ENV"
            - uses: apexskier/github-release-commenter@v1
              with:
                GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}
                comment-template: |-
                  :tada: This is included in version {release_link} :tada:

                  The release is available on:

                  * [GitHub releases](https://github.com/michaelfaith/mfaith-create/releases/tag/{release_tag})
                  * [npm package (@\${{ needs.publish.outputs.dist_tag }} dist-tag)](https://www.npmjs.com/package/@mfaith/create/v/\${{ env.npm_version }})

                  Cheers! 📦🚀
      ",
            },
          },
        },
        "suggestions": [
          "- add test-owner/test-repository and \`release.yml\` as a Trusted Publisher on:
         https://www.npmjs.com/package/@test/create/access",
        ],
      }
    `);
  });

  test('with props', () => {
    const creation = testBlock(releasePlease, {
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
      options: optionsBase,
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "extensions": [
          {
            "block": "[Block CSpell]",
            "props": {
              "words": [
                "apexskier",
                "RELEASEBOT",
                "npmx",
              ],
            },
          },
          {
            "block": "[Block Oxfmt]",
            "props": {
              "ignorePatterns": [
                "/CHANGELOG.md",
              ],
            },
          },
          {
            "block": "[Block Prettier]",
            "props": {
              "ignores": [
                "/CHANGELOG.md",
              ],
            },
          },
          {
            "block": "[Block README.md]",
            "props": {
              "badges": [
                {
                  "alt": "Package version on npmx",
                  "href": "https://npmx.dev/package/test-package-name",
                  "src": "https://npmx.dev/api/registry/badge/version/test-package-name?style=shieldsio",
                },
              ],
            },
          },
          {
            "block": "[Block Repository Labels]",
            "props": {
              "additionalLabels": [
                {
                  "color": "#bfd4f2",
                  "description": "Label used for release PRs that have not yet merged.",
                  "name": "autorelease: pending",
                },
                {
                  "color": "#c2e0c6",
                  "description": "Label used for release PRs that have already merged, and the release has been made.",
                  "name": "autorelease: tagged",
                },
              ],
            },
          },
          {
            "block": "[Block Repository Secrets]",
            "props": {
              "secrets": [
                {
                  "description": "an app Private Key for generating an ephemeral token",
                  "name": "RELEASEBOT_APP_PRIVATE_KEY",
                },
              ],
            },
          },
          {
            "block": "[Block Repository Variables]",
            "props": {
              "variables": [
                {
                  "description": "the client id for an app that generates an ephemeral token",
                  "name": "RELEASEBOT_APP_CLIENT_ID",
                },
              ],
            },
          },
        ],
        "files": {
          ".github": {
            "release-please": {
              "release-please-config.main.json": "{"bump-minor-pre-major":true,"bump-patch-for-minor-pre-major":true,"changelog-sections":[{"type":"feat","section":"🚀 Features","hidden":false},{"type":"fix","section":"🩹 Bug Fixes","hidden":false},{"type":"perf","section":"🏁 Performance Improvements","hidden":false},{"type":"build","hidden":true},{"type":"chore","hidden":true},{"type":"ci","hidden":true},{"type":"docs","hidden":true},{"type":"refactor","hidden":true},{"type":"test","hidden":true}],"include-component-in-tag":false,"initial-version":"0.1.0","release-type":"node","packages":{".":{}}}",
              "release-please-manifest.main.json": "{
        ".": "0.0.0"
      }",
            },
            "workflows": {
              "release.yml": "name: Release

      on:
        push:
          branches:
            - main

      concurrency:
        group: \${{ github.workflow }}

      permissions: {}

      jobs:
        release_please:
          name: Manage Release PR
          if: github.event.repository.fork != true
          runs-on: ubuntu-latest
          permissions:
            contents: read
          outputs:
            releases_created: \${{ steps.release.outputs.releases_created }}
            tag_name: \${{ steps.release.outputs.tag_name }}
          steps:
            - name: Create Token
              id: create_token
              uses: actions/create-github-app-token@v3.2.0
              with:
                client-id: \${{ vars.RELEASEBOT_APP_CLIENT_ID }}
                permission-contents: write
                permission-pull-requests: write
                private-key: \${{ secrets.RELEASEBOT_APP_PRIVATE_KEY }}
            - name: Release Please
              id: release
              uses: googleapis/release-please-action@v5.0.0
              with:
                config-file: .github/release-please/release-please-config.\${{ github.ref_name }}.json
                manifest-file: .github/release-please/release-please-manifest.\${{ github.ref_name }}.json
                target-branch: \${{ github.ref_name }}
                token: \${{ steps.create_token.outputs.token }}

        publish:
          name: Publish Package
          if: \${{ needs.release_please.outputs.releases_created == 'true' }}
          needs: release_please
          runs-on: ubuntu-latest
          permissions:
            contents: read
            id-token: write
          outputs:
            dist_tag: \${{ steps.determine_dist_tag.outputs.dist_tag }}
          steps:
            - uses: $/.github/actions/setup
            - name: Determine dist-tag
              id: determine_dist_tag
              run: |-
                echo "Release tag: $TAG_NAME"

                if [[ "$TAG_NAME" == *"-alpha."* ]]; then
                  DIST_TAG=alpha
                elif [[ "$TAG_NAME" == *"-beta."* ]]; then
                  DIST_TAG=beta
                elif [[ "$TAG_NAME" == *"-rc."* ]]; then
                  DIST_TAG=rc
                elif [[ "$TAG_NAME" == *"-"* ]]; then
                  DIST_TAG=next
                else
                  DIST_TAG=latest
                fi

                echo "dist_tag=$DIST_TAG" >> "$GITHUB_OUTPUT"
              env:
                TAG_NAME: \${{ needs.release_please.outputs.tag_name }}
            - name: Build
              run: zero
            - name: Build
              run: one
            - name: Build
              run: two
            - name: Publish
              run: |-
                echo "Publishing to npm with dist-tag '$DIST_TAG'"
                pnpm publish --publish-branch "$BRANCH_NAME" --tag "$DIST_TAG"
              env:
                BRANCH_NAME: \${{ github.ref_name }}
                DIST_TAG: \${{ steps.determine_dist_tag.outputs.dist_tag }}

        post_release:
          name: Post Release Comments
          needs: publish
          runs-on: ubuntu-latest
          permissions:
            issues: write
            pull-requests: write
          steps:
            - uses: actions/checkout@v7
              with:
                fetch-depth: 0
                persist-credentials: false
            - run: echo "npm_version=$(npm pkg get version | tr -d '"')" >> "$GITHUB_ENV"
            - uses: apexskier/github-release-commenter@v1
              with:
                GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}
                comment-template: |-
                  :tada: This is included in version {release_link} :tada:

                  The release is available on:

                  * [GitHub releases](https://github.com/michaelfaith/mfaith-create/releases/tag/{release_tag})
                  * [npm package (@\${{ needs.publish.outputs.dist_tag }} dist-tag)](https://www.npmjs.com/package/@mfaith/create/v/\${{ env.npm_version }})

                  Cheers! 📦🚀
      ",
            },
          },
        },
        "suggestions": [
          "- add test-owner/test-repository and \`release.yml\` as a Trusted Publisher on:
         https://www.npmjs.com/package/test-package-name/access",
        ],
      }
    `);
  });

  test('transition mode', () => {
    const creation = testBlock(releasePlease, {
      mode: 'transition',
      options: optionsBase,
    });

    expect(creation.extensions).toContainEqual(
      removeFiles({
        files: ['.github/workflows/post-release.{yaml,yml}', '.github/workflows/release.yaml'],
      }),
    );
  });

  describe('intake', () => {
    it('should return undefined when the release please manifest does not exist', () => {
      const actual = testIntake(releasePlease, {
        files: {},
      });

      expect(actual).toBeUndefined();
    });

    it('should return undefined when the manifest exists but does not contain a version', () => {
      const actual = testIntake(releasePlease, {
        files: {
          '.github': {
            'release-please': {
              'release-please-manifest.main.json': [JSON.stringify({})],
            },
          },
        },
      });

      expect(actual).toBeUndefined();
    });

    it('should return a version when the manifest exists and has a version', () => {
      const actual = testIntake(releasePlease, {
        files: {
          '.github': {
            'release-please': {
              'release-please-manifest.main.json': [JSON.stringify({ '.': '13.0.0' })],
            },
          },
        },
      });

      expect(actual).toEqual({ currentVersion: '13.0.0' });
    });
  });
});
