---
name: create-block
description: Create a new block in the mfaith-create repo, including its tests, preset, public exports, and docs. Use whenever the user asks to add, create, or scaffold a block, add support for a new tool or generated file to the template, or split part of an existing block into its own.
---

# Create a block

A block is one piece of tooling that `@mfaith/create` can add to a repository. Most of the work is in `src/blocks/<name>.ts`, but a block also has to be registered in several other places, and not all of them are covered by tests.

## 1. Settle the design

Check that a new block is the right change. If an existing block already owns the tool or file, a new prop on that block may be better.

Then settle these, asking the user only about what their request and the code don't answer:

- **Preset:** the lowest one that should include it, or none. Each preset includes the one before it. This is the user's decision, so ask if they haven't said.
  - **Minimal:** what nearly every repository needs.
  - **Common:** useful to most repositories, but not essential.
  - **Everything:** stricter or more specialized tooling.
  - **None:** alternatives to a default (`ncc`), or only for some kinds of project (`webExt`).
- **Public or internal:** blocks are public by default. Keep one internal only if it's plumbing for other blocks, such as `removeFiles`.
- **Props:** only add props that another block or a user's config file would need to set.

Read one or two existing blocks close to the new one before writing anything:

| The block mostly...                     | Look at                         |
| --------------------------------------- | ------------------------------- |
| Writes a file                           | `gitattributes`, `securityDocs` |
| Adds an ESLint plugin                   | `eslintRegexp`                  |
| Only extends other blocks               | `consoleFailTest`, `pnpmDedupe` |
| Sets up a tool with its own config file | `knip`, `oxfmt`                 |
| Reads existing settings back into props | `sideEffects`, `knip`           |
| Runs commands                           | `githubActionsLock`             |
| Sends GitHub API requests               | `githubIssueTypes`              |

## 2. Name it

For a block named "GitHub Issue Types":

| What                | Convention                            | Example                      |
| ------------------- | ------------------------------------- | ---------------------------- |
| File and export     | camelCase, no `block` prefix          | `githubIssueTypes`           |
| Props interface     | PascalCase, ending in `Props`         | `GithubIssueTypesProps`      |
| `about.name`        | Title Case, or the tool's own styling | `GitHub Issue Types`         |
| Public export       | `block` prefix                        | `blockGithubIssueTypes`      |
| Public props export | `Block` prefix                        | `BlockGithubIssueTypesProps` |
| CLI flags           | Generated from `about.name`           | `--add-github-issue-types`   |

ESLint plugin blocks are named `eslint<Plugin>`, with an `about.name` of `ESLint <Plugin> Plugin`.

## 3. Write the block

```ts
import { z } from 'zod';

import { base } from '../base.ts';
import { getPackageDependencies } from '../data/packageData.ts';
import type { BlockWithProps } from './Block.ts';
import { packageJson } from './packageJson.ts';

export interface ExampleProps {
  ignores?: string[] | undefined;
}

export const example: BlockWithProps<ExampleProps> = base.createBlock({
  about: {
    name: 'Example',
    description: 'Sets up Example to check the project.',
  },
  props: {
    ignores: z.array(z.string()).default([]),
  },
  produce: ({ options, props }) => {
    const { ignores } = props;

    return {
      extensions: [
        packageJson({
          properties: {
            devDependencies: getPackageDependencies('example'),
          },
        }),
      ],
      files: {
        'example.json': JSON.stringify({ ignores, name: options.repository }),
      },
    };
  },
});
```

- Always annotate the export, with `BlockWithProps<...>` or `BlockWithoutProps`. Without props, leave out `props` and the interface.
- Give every block an `about.description`: one sentence on what it does for the project.
- Order the members `about`, `props`, `intake`, `produce`, `setup`, `transition`, leaving out any that aren't needed.
- Put large default data in `<name>.data.ts`, and helpers or schemas in a `<name>/` folder.

### Change shared files through their block

Never write to a file that another block owns. Extend that block instead, listing extensions alphabetically:

| To change                       | Extend                                  |
| ------------------------------- | --------------------------------------- |
| `package.json`                  | `packageJson`                           |
| `pnpm-workspace.yaml`           | `pnpmWorkspace`                         |
| CI jobs                         | `githubActionsCi`                       |
| `.github/DEVELOPMENT.md`        | `developmentDocs`                       |
| ESLint config                   | `eslint`                                |
| VS Code extensions and settings | `vscode`                                |
| `.gitignore`                    | `gitignore`                             |
| Paths that tools should skip    | `cspell`, `eslint`, `oxfmt`, `prettier` |

`oxfmt` and `prettier` are alternatives, so formatting changes usually need to go to both.

An extension only applies if the block it extends is also included, so a block shouldn't depend on one from a higher preset to work.

### Use the existing helpers

- **Dependencies:** `getPackageDependencies()` copies the version from this repo's own `package.json`, where Renovate keeps it current, and throws if the package isn't there. Add the package to `devDependencies` with an exact version. If nothing here imports or runs it, Knip will report it as unused: add it to `ignoreDependencies` in both `knip.config.ts` and `src/integration.test.ts`. A block in no preset, for a tool this repo doesn't use, can have a version range written in it instead, like `ncc`.
- **ESLint plugins:** `eslint` adds each `imports` source to `devDependencies` itself, so don't also add it through `packageJson`. The plugin still has to be in this repo's `package.json`.
- **GitHub Actions:** use `resolveUses()` for action versions, and the helpers in `src/blocks/workflows/` for whole workflows.
- **File contents:** use `formatYaml`, `formatWorkflowYaml`, and `formatTextLines` from `src/blocks/files/`.
- **Commands:** give `scripts` a `phase` from `CommandPhase`.

### Handle existing repositories

- **`intake`** reads existing files back into props, so that running the template again doesn't lose a user's customizations. Add it if users are likely to edit the generated file by hand. Use the helpers in `src/blocks/intake/`, validate with zod's `safeParse`, and return `undefined` if there's nothing to read.
- **`transition`** cleans up what the block replaces, using `removeDependencies`, `removeFiles`, and `removeWorkflows`. Add it if there are older tools, config file names, or workflows to remove. Check that the patterns can't match a file the block creates.

If the block needs information that isn't in the options yet, add it to `src/Options.ts`, read it in `src/options/read<Name>.ts` with its own test, and wire it into `src/base.ts`. Then document it in `docs/CLI.md`, or in `docs/Configuration Files.md` if it isn't practical on the command line.

## 4. Test it

Create `src/blocks/<name>.test.ts`, using `describe(<name>, ...)` with the block itself rather than a string, `optionsBase` from `options.fakes.ts`, and `testBlock` from `bingo-stratum-testers`.

Cover the output without props, with each prop, and for each branch on `options`. Also cover `transition` with `mode: 'transition'`, and `intake` using `testIntake` with missing, invalid, and valid files. Inline snapshots suit full output. Let Vitest write them, then read them to check they're right.

## 5. Register it

| Where                 | Which blocks | What to add                                                          |
| --------------------- | ------------ | -------------------------------------------------------------------- |
| `src/presets/*.ts`    | In a preset  | Import and list it in the lowest preset only. The others inherit it. |
| `src/template.ts`     | In no preset | Import and list it in `blocks`.                                      |
| `src/blocks/index.ts` | Public       | Export the block and its props type.                                 |
| `src/index.ts`        | Public       | Export both again, with the `block` and `Block` prefixes.            |
| `docs/Blocks.md`      | Public       | Add a table row, and usually a section (see below).                  |

No test fails if a block is missing from both the presets and `src/template.ts`, but its `--add-*` and `--exclude-*` flags won't exist. No test checks `src/index.ts` either.

### Document it

In `docs/Blocks.md`:

- Add a row to the table, in alphabetical order by name. Use `✔️` for Minimal, `✅` for Common, and `💯` for Everything, marking every preset that includes the block.
- Describe it under the heading for its lowest preset: what the tool is, with a link, and any command it adds. Add new headings to the list of links at the top of that section, and to the list under "Everything".
- If it has props users are likely to set, include a short config example, as "GitHub Issue Types" does.

## 6. Apply it to this repository

This repo uses its own template, and `src/integration.test.ts` checks that the "Everything" preset's output matches the files on disk. If the block is in a preset, make the same changes to this repo's files by hand: its config files, `package.json`, `.github/`, and so on. Run `pnpm install` if dependencies changed. If workflow actions changed, `.github/workflows/actions.lock` has to be regenerated with `gh actions-lock`.

Don't run the template on this repo to do this, because it can also change settings on GitHub. If this repo needs different props from the defaults, add them to the extensions in the integration test. Don't change the block to suit this repo.

## 7. Check it

Run what CI runs, and fix anything that fails:

```shell
pnpm format
pnpm build
pnpm tsc
pnpm lint
pnpm lint:spelling
pnpm knip
pnpm knip --strict
pnpm dedupe --check
pnpm test run
```

If `pnpm lint:spelling` rejects a real word, add it to `cspell.json`. The integration test reads the words from there, so it doesn't need them too.

For a public block or one in a preset, also confirm that the flags exist, using the block's flag name:

```shell
node --input-type=module -e "import { template } from './src/template.ts'; console.log('add-example' in template.options)"
```

When finished, tell the user which preset the block is in, what was added to this repo's own files, and anything that wasn't checked. Use `feat(<BlockName>): ...` for the commit or PR title.
