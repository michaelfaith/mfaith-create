# Blocks

`@mfaith/create` provides several dozen pieces of tooling, ranging from code building and formatting to various forms of GitHub repository management.
Each can be individually turned off or on.

This table summarizes each block and which base levels they're included in:

| Block                                | Flags                                                                                          | Minimal | Common | Everything |
| ------------------------------------ | ---------------------------------------------------------------------------------------------- | ------- | ------ | ---------- |
| All Contributors                     | `--add-all-contributors`, `--exclude-all-contributors`                                         |         | ✅     | 💯         |
| Are The Types Wrong                  | `--add-are-the-types-wrong`, `--exclude-are-the-types-wrong`                                   |         |        |            |
| Bin                                  | `--add-bin`, `--exclude-bin`                                                                   |         |        |            |
| Contributing Docs                    | `--add-contributing-docs`, `--exclude-contributing-docs`                                       | ✔️      | ✅     | 💯         |
| Code of Conduct                      | `--add-code-of-conduct`, `--exclude-code-of-conduct`                                           | ✔️      | ✅     | 💯         |
| Console Fail Test                    | `--add-console-fail-test`, `--exclude-console-fail-test`                                       |         |        | 💯         |
| CSpell                               | `--add-cspell`, `--exclude-cspell`                                                             |         |        | 💯         |
| Codecov                              | `--add-codecov`, `--exclude-codecov`                                                           |         | ✅     | 💯         |
| Development Docs                     | `--add-development-docs`, `--exclude-development-docs`                                         | ✔️      | ✅     | 💯         |
| ESLint                               | `--add-eslint`, `--exclude-eslint`                                                             | ✔️      | ✅     | 💯         |
| ESLint Comments Plugin               | `--add-eslint-comments-plugin`, `--exclude-eslint-comments-plugin`                             |         |        | 💯         |
| ESLint JSDoc Plugin                  | `--add-eslint-jsdoc-plugin`, `--exclude-eslint-jsdoc-plugin`                                   |         |        | 💯         |
| ESLint JSONC Plugin                  | `--add-eslint-jsonc-plugin`, `--exclude-eslint-jsonc-plugin`                                   |         |        | 💯         |
| ESLint Markdown Plugin               | `--add-eslint-markdown-plugin`, `--exclude-eslint-markdown-plugin`                             |         | ✅     | 💯         |
| ESLint Markdown Links Plugin         | `--add-eslint-markdown-links-plugin`, `--exclude-eslint-markdown-links-plugin`                 |         |        | 💯         |
| ESLint More Styling                  | `--add-eslint-more-styling`, `--exclude-eslint-more-styling`                                   |         |        | 💯         |
| ESLint Node Plugin                   | `--add-eslint-node-plugin`, `--exclude-eslint-node-plugin`                                     |         |        | 💯         |
| ESLint package.json Plugin           | `--add-eslint-package-json-plugin`, `--exclude-eslint-package-json-plugin`                     |         | ✅     | 💯         |
| ESLint Perfectionist Plugin          | `--add-eslint-perfectionist-plugin`, `--exclude-eslint-perfectionist-plugin`                   |         |        | 💯         |
| ESLint Plugin                        | `--add-eslint-plugin`, `--exclude-eslint-plugin`                                               |         |        |            |
| ESLint Prefer Arrow Functions Plugin | `--add-eslint-prefer-arrow-functions-plugin`, `--exclude-eslint-prefer-arrow-functions-plugin` |         |        | 💯         |
| ESLint Regexp Plugin                 | `--add-eslint-regexp-plugin`, `--exclude-eslint-regexp-plugin`                                 |         |        | 💯         |
| ESLint YML Plugin                    | `--add-eslint-yml-plugin`, `--exclude-eslint-yml-plugin`                                       |         |        | 💯         |
| Exports                              | `--add-exports`, `--exclude-exports`                                                           | ✔️      | ✅     | 💯         |
| Funding                              | `--add-funding`, `--exclude-funding`                                                           |         | ✅     | 💯         |
| Gitattributes                        | `--add-gitattributes`, `--exclude-gitattributes`                                               | ✔️      | ✅     | 💯         |
| GitHub Actions CI                    | `--add-github-actions-ci`, `--exclude-github-actions-ci`                                       | ✔️      | ✅     | 💯         |
| GitHub Issue Templates               | `--add-github-issue-templates`, `--exclude-github-issue-templates`                             | ✔️      | ✅     | 💯         |
| GitHub Issue Types                   | `--add-github-issue-types`, `--exclude-github-issue-types`                                     | ✔️      | ✅     | 💯         |
| GitHub PR Template                   | `--add-github-pr-template`, `--exclude-github-pr-template`                                     | ✔️      | ✅     | 💯         |
| Gitignore                            | `--add-gitignore`, `--exclude-gitignore`                                                       | ✔️      | ✅     | 💯         |
| Knip                                 | `--add-knip`, `--exclude-knip`                                                                 |         |        | 💯         |
| Lint PR                              | `--add-lint-pr`, `--exclude-lint-pr`                                                           |         | ✅     | 💯         |
| MIT License                          | `--add-mit-license`, `--exclude-mit-license`                                                   | ✔️      | ✅     | 💯         |
| ncc                                  | `--add-ncc`, `--exclude-ncc`                                                                   |         |        |            |
| nvmrc                                | `--add-nvmrc`, `--exclude-nvmrc`                                                               |         |        | 💯         |
| Oxfmt                                | `--add-oxfmt`, `--exclude-oxfmt`                                                               | ✔️      | ✅     | 💯         |
| Package JSON                         | `--add-package-json`, `--exclude-package-json`                                                 | ✔️      | ✅     | 💯         |
| pnpm Dedupe                          | `--add-pnpm-dedupe`, `--exclude-pnpm-dedupe`                                                   |         | ✅     | 💯         |
| pnpm workspace                       | `--add-pnpm-workspace`, `--exclude-pnpm-workspace`                                             | ✔️      | ✅     | 💯         |
| Prettier                             | `--add-prettier`, `--exclude-prettier`                                                         |         |        |            |
| Prettier Plugin Sentences Per Line   | `--add-prettier-plugin-sentences-per-line`, `--exclude-prettier-plugin-sentences-per-line`     |         |        |            |
| PR Preview Release                   | `--add-pr-preview-release`, `--exclude-pr-preview-release`                                     |         | ✅     | 💯         |
| Publish Config                       | `--add-publish-config`, `--exclude-publish-config`                                             | ✔️      | ✅     | 💯         |
| README.md                            | `--add-readme-md`, `--exclude-readme-md`                                                       | ✔️      | ✅     | 💯         |
| Release Please                       | `--add-release-please`, `--exclude-release-please`                                             |         | ✅     | 💯         |
| Renovate                             | `--add-renovate`, `--exclude-renovate`                                                         |         |        | 💯         |
| Security Docs                        | `--add-security-docs`, `--exclude-security-docs`                                               | ✔️      | ✅     | 💯         |
| Side Effects                         | `--add-side-effects`, `--exclude-side-effects`                                                 | ✔️      | ✅     | 💯         |
| Templated With                       | `--add-templated-with`, `--exclude-templated-with`                                             | ✔️      | ✅     | 💯         |
| tsdown                               | `--add-tsdown`, `--exclude-tsdown`                                                             | ✔️      | ✅     | 💯         |
| TypeScript                           | `--add-typescript`, `--exclude-typescript`                                                     | ✔️      | ✅     | 💯         |
| Vitest                               | `--add-vitest`, `--exclude-vitest`                                                             |         | ✅     | 💯         |
| VS Code                              | `--add-vs-code`, `--exclude-vs-code`                                                           |         |        | 💯         |
| Web-ext                              | `--add-web-ext`, `--exclude-web-ext`                                                           |         |        |            |
| zizmor                               | `--add-zizmor`, `--exclude-zizmor`                                                             |         |        | 💯         |

For example, this uses ncc instead of the default tsdown builder:

```shell
pnpm create @mfaith --add-ncc --exclude-tsdown
```

See also [CLI](./CLI.md) for customizing templated repositories when running `pnpm create @mfaith`.

## "Minimal" Base Level

These tooling pieces are the ones that most repositories should generally always have enabled.
Other pieces of tooling are likely to not work as well (or at all) if these are removed.

The _"minimal"_ base is best suited for projects that are very small and not likely to change very frequently.
However, they'll be missing out on many of the great tooling pieces enabled in more comprehensive bases.
We strongly recommend using at least the [_"common"_ base level](#common-base-level) instead for most repositories.

- [Building](#building)
- [Formatting](#formatting)
- [Linting](#linting)
- [Package Management](#package-management)
- [Repository Templates](#repository-templates)
- [Type Checking](#type-checking)

### Building

[**tsdown**](https://tsdown.dev): Builds output definitions and JavaScript files.
Each `*.ts` source file within `src/` is built into `.d.ts` and `.js` output files in `dist/`.

Building once:

```shell
pnpm build
```

Building in watch mode:

```shell
pnpm build --watch
```

### Formatting

[**Prettier**](https://prettier.io): Formats code for developers and enforces a consistent formatting style.
It's run on file save per [VS Code](https://code.visualstudio.com/docs/getstarted/settings) settings and as a Git commit hook via [husky](https://typicode.github.io/husky) and [lint-staged](https://github.com/okonet/lint-staged).
Additional formatting can be provided by the following plugins:

- [prettier-plugin-curly](https://github.com/JoshuaKGoldberg/prettier-plugin-curly)
- [prettier-plugin-padding-lines](https://github.com/JoshuaKGoldberg/prettier-plugin-padding-lines)
- [prettier-plugin-sentences-per-line](https://github.com/JoshuaKGoldberg/sentences-per-line/tree/main/packages/prettier-plugin-sentences-per-line)
- [prettier-plugin-sh](https://github.com/un-ts/prettier/tree/master/packages/sh)
- [prettier-plugin-packagejson](https://github.com/matzkoh/prettier-plugin-packagejson)

Auto-formatting all files:

```shell
pnpm format --write
```

### Linting

[**ESLint**](https://eslint.org): Static analysis for JavaScript code that detects likely logical issues and helps enforce consistent code style.
Uses [**typescript-eslint**](https://typescript-eslint.io) to understand TypeScript syntax and include TypeScript-specific rules.

Linting all files:

```shell
pnpm lint
```

Linting all files, auto-fixing fixable rule reports:

```shell
pnpm lint --fix
```

### Package Management

[**pnpm**](https://pnpm.io): Disk-efficient package manager alternative to npm.
It caches packages in a computer-wide registry and symlinks installed packages within that registry.

Installing packages:

```shell
pnpm install
```

Some packages ship [agent skills](https://pnpm.io/agent-skills), which pnpm links into the project for coding agents to use once they're approved in `pnpm-workspace.yaml`.
When the tsdown block is included, the skills from tsdown are approved.
pnpm links them into the directories set by [`skills.dirs`](https://pnpm.io/settings/build#skillsdirs) in your global pnpm config, or the agent directories it detects if that isn't set.

To turn skills off for a package, set `permissions.<package>.skills` to `false` in `pnpm-workspace.yaml`.

### Repository Templates

In code, assorted repository documentation files for GitHub are created:

- [Code of conduct](https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/adding-a-code-of-conduct-to-your-project)
- [Contributing guide](https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/setting-guidelines-for-repository-contributors)
- [Issue and PR templates](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/about-issue-and-pull-request-templates)
- [Security policy](https://docs.github.com/en/code-security/getting-started/adding-a-security-policy-to-your-repository)

[GitHub Actions workflows](https://github.com/features/actions) are added for each of the enabled tooling pieces to run them in CI.

On the GitHub repository, metadata will be populated:

- [Issue labels](https://docs.github.com/en/issues/using-labels-and-milestones-to-track-work/managing-labels) for issue areas, statuses, and types.
- [Issue types](#github-issue-types) for administrative tasks, bugs, chores, and features.
- [Repository settings](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features) such as [branch rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository) and [squash merging PRs](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges)

#### GitHub Issue Types

`Admin`, `Bug`, `Chore`, and `Feature` [issue types](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/managing-issue-types-in-an-organization) are created on the organization or user that owns the repository, or updated if they're different.
Use the `issueTypes` prop in a [configuration file](./Configuration%20Files.md#extensions) to use your own list instead.
It fully replaces the defaults, so include any of them that you want to keep:

```ts
blockGithubIssueTypes({
  issueTypes: [
    { name: 'Defect', description: 'Something is broken', color: 'orange', templates: ['bug'] },
    { name: 'Epic', description: 'A large body of work', color: 'purple' },
    {
      name: 'Maintenance',
      description: 'Upkeep of the repository',
      color: 'gray',
      templates: ['documentation', 'tooling'],
    },
  ],
});
```

Use `templates` to choose which issue templates use each issue type: `bug`, `documentation`, `feature`, or `tooling`.
By default, bugs use `Bug`, features use `Feature`, and documentation and tooling use `Chore`.
Types already in existing issue templates are replaced.

Templates that aren't assigned an issue type don't have one.

Issue types are shared by every repository with the same owner.
Existing issue types that aren't listed are never deleted, but repositories that define the same issue type differently will overwrite each other's changes.
Use `--exclude-github-issue-types` in repositories that shouldn't manage them.

For a repository owned by an organization, changing issue types requires being an administrator of the organization and having a token with the `admin:org` scope:

```shell
gh auth refresh --scopes admin:org
```

For a repository owned by a user, it requires being signed in as that user and having a token with the `user` scope:

```shell
gh auth refresh --scopes user
```

If the existing issue types can't be read, such as when the repository is owned by a different user, they're left alone, but the issue templates still use the types from the list.

### Type Checking

[**TypeScript**](https://typescriptlang.org): A typed superset of JavaScript that ensures runtime behavior matches the code's intent.
Configured with strict compiler options, including [`noImplicitAny`](https://aka.ms#noImplicitAny) and [`strict`](https://aka.ms#strict).

Type checking once:

```shell
pnpm tsc
```

Type checking in watch mode:

```shell
pnpm tsc --watch
```

## "Common" Base Level

These added tooling pieces are those that aren't quite essential for a repository, but are still very commonly useful.
This is recommended for most users of `@mfaith/create` to start with.

- [Contributors](#contributors)
- [Knip](#knip)
- [Lint PR](#lint-pr)
- [Releases](#releases)
- [Renovate](#renovate)
- [Testing](#testing)

### Contributors

[**All Contributors**](https://allcontributors.org): Tracks various kinds of contributions and displays them in a nicely formatted table in the README.md.
Contributions will be auto-detected when possible using [all-contributors-auto-action](https://github.com/JoshuaKGoldberg/all-contributors-auto-action).

### Knip

[**Knip**](https://github.com/webpro/knip): Detects unused files, dependencies, and code exports.

Running Knip:

```shell
pnpm knip
```

### Lint PR

**Lint PR**: checks each PR title to ensure that it conforms with semantic versioning standards (used by Release Please for changelog automation).

### Releases

[**Release Please**](https://github.com/googleapis/release-please): Generates changelogs, bumps the package version, creates GitHub release, and publishes to npm based on [conventional commits](https://www.conventionalcommits.org).

### Renovate

[**Renovate**](https://docs.renovatebot.com): Keeps dependencies up-to-date with PRs, configured to wait a week after each update for safety.

### Testing

[**Vitest**](https://vitest.dev): Fast unit tests, configured with coverage tracking.

[`@vitest/eslint-plugin`](https://github.com/vitest-dev/eslint-plugin-vitest) is added to the ESLint config to lint for Vitest-specific issues.

If you want to force tests to fail when unexpected console output is detected at test time, you can add the `consoleFailTest` block.

Running tests in watch mode:

```shell
pnpm test
```

Running tests in watch mode and auto-updating [Vitest snapshots](https://vitest.dev/guide/snapshot.html):

```shell
pnpm test -u
```

Running tests once with coverage tracking:

```shell
pnpm test run --coverage
```

## "Everything" Base Level

This level is for developers who are eager to get the maximum tooling benefits in a repository.
Using the _"everything"_ level will gain you comprehensive, strict coverage of all sorts of repository issues, including auto-sorting of properties and strict ESLint configs.

- [Blocks](#blocks)
  - ["Minimal" Base Level](#minimal-base-level)
    - [Building](#building)
    - [Formatting](#formatting)
    - [Linting](#linting)
    - [Package Management](#package-management)
    - [Repository Templates](#repository-templates)
    - [Type Checking](#type-checking)
  - ["Common" Base Level](#common-base-level)
    - [Contributors](#contributors)
    - [Knip](#knip)
    - [Lint PR](#lint-pr)
    - [Releases](#releases)
    - [Renovate](#renovate)
    - [Testing](#testing)
  - ["Everything" Base Level](#everything-base-level)
    - [Dedupe Check](#dedupe-check)
    - [Lint Arrow Functions](#lint-arrow-functions)
    - [Lint ESLint](#lint-eslint)
    - [Lint JSDoc](#lint-jsdoc)
    - [Lint JSON](#lint-json)
    - [Lint Package JSON](#lint-package-json)
    - [Lint Regexp](#lint-regexp)
    - [Lint Spelling](#lint-spelling)
    - [Lint Strict](#lint-strict)
    - [Lint Stylistic](#lint-stylistic)
    - [Lint YML](#lint-yml)
    - [Scan GitHub Actions](#scan-github-actions)

### Dedupe Check

Uses [`pnpm dedupe`](https://pnpm.io/cli/dedupe) to deduplicate package dependencies.

### Lint Arrow Functions

[`eslint-plugin-prefer-arrow-functions`](https://github.com/JamieMason/eslint-plugin-prefer-arrow-functions): Prefers arrow functions over plain functions, except where they aren't equivalent, such as functions that use `this`.

Most existing functions can be converted automatically with `pnpm lint --fix`.
Review the result, because arrow functions aren't hoisted: a helper declared below the code that calls it may need to be moved above it.

### Lint ESLint

[`@eslint-community/eslint-plugin-eslint-comments`](https://eslint-community.github.io/eslint-plugin-eslint-comments): Enforces proper usage of [ESLint configuration comments](https://eslint.org/docs/latest/use/configure/rules#using-configuration-comments).

### Lint JSDoc

[`eslint-plugin-jsdoc`](https://github.com/gajus/eslint-plugin-jsdoc): Enforces good practices around JSDoc comments.

### Lint JSON

[`eslint-plugin-jsonc`](https://github.com/ota-meshi/eslint-plugin-jsonc): Adds linting for `.json` and `.jsonc` files.

### Lint Package JSON

[`eslint-plugin-package-json`](https://github.com/JoshuaKGoldberg/eslint-plugin-package-json): Linting for `package.json` files.

### Lint Regexp

[`eslint-plugin-regexp`](https://github.com/ota-meshi/eslint-plugin-regexp): Detects issues with JavaScript regular expressions, such as potential exponential complexity.

### Lint Spelling

[**CSpell**](https://cspell.org): Spell checking for code.
Helps detect typos based on a configurable user dictionary (`cspell.json`).

```shell
pnpm lint:spelling
```

### Lint Strict

Enables [typescript-eslint's strict configs](https://typescript-eslint.io/linting/configs/#strict) for increased scrutiny around code logic.

### Lint Stylistic

Enables [typescript-eslint's stylistic configs](https://typescript-eslint.io/linting/configs/#stylistic) for increased scrutiny around consistent code style.

### Lint YML

[`eslint-plugin-yml`](https://ota-meshi.github.io/eslint-plugin-yml): Adds linting for `yml` and `yaml` files, such as sorting keys.

### Scan GitHub Actions

[**zizmor**](https://docs.zizmor.sh): Finds security issues in GitHub Actions workflows, such as excessive permissions and template injection.
It runs in CI using [`zizmor-action`](https://github.com/zizmorcore/zizmor-action), and shows any findings as annotations on the pull request.

To ignore a finding that doesn't apply, add a [`# zizmor: ignore[rule]` comment](https://docs.zizmor.sh/usage/#ignoring-results) to the line it's reported on.
