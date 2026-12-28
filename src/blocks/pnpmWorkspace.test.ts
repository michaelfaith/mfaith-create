import { testBlock, testIntake } from 'bingo-stratum-testers';
import { dump, load } from 'js-yaml';
import { describe, expect, it, test } from 'vitest';

import { optionsBase } from './options.fakes.ts';
import { pnpmWorkspace } from './pnpmWorkspace.ts';

describe(pnpmWorkspace, () => {
  test('without props', () => {
    const creation = testBlock(pnpmWorkspace, {
      options: optionsBase,
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "files": {
          "pnpm-workspace.yaml": "trustPolicy: no-downgrade
      ",
        },
      }
    `);
  });

  test('transition mode without files', () => {
    const creation = testBlock(pnpmWorkspace, {
      mode: 'transition',
      options: optionsBase,
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "files": {
          "pnpm-workspace.yaml": "trustPolicy: no-downgrade
      ",
        },
      }
    `);
  });

  test('with props', () => {
    const creation = testBlock(pnpmWorkspace, {
      props: {
        config: {
          minimumReleaseAge: 1440,
          trustPolicy: 'off',
        },
      },
      options: optionsBase,
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "files": {
          "pnpm-workspace.yaml": "minimumReleaseAge: 1440

      trustPolicy: off
      ",
        },
      }
    `);
  });

  test('with approveSkills', () => {
    const creation = testBlock(pnpmWorkspace, {
      props: {
        approveSkills: ['tsdown'],
        config: { permissions: { 'simple-git-hooks': { build: false }, zx: { build: true } } },
      },
      options: optionsBase,
    });

    expect(creation).toMatchInlineSnapshot(`
      {
        "files": {
          "pnpm-workspace.yaml": "permissions:
        simple-git-hooks:
          build: false
        tsdown:
          skills: true
        zx:
          build: true

      trustPolicy: no-downgrade
      ",
        },
      }
    `);
  });

  test.each([false, ['tsdown-migrate']])(
    'approveSkills keeps an existing decision of %j',
    (skills) => {
      const permissions = { tsdown: { build: true, skills } };
      const creation = testBlock(pnpmWorkspace, {
        props: { approveSkills: ['tsdown'], config: { permissions } },
        options: optionsBase,
      });

      expect(load(creation.files?.['pnpm-workspace.yaml'] as string)).toEqual({
        permissions,
        trustPolicy: 'no-downgrade',
      });
    },
  );

  describe('intake', () => {
    it('returns undefined when pnpm-workspace.yaml does not exist', () => {
      const actual = testIntake(pnpmWorkspace, {
        files: {},
      });

      expect(actual).toBeUndefined();
    });

    it('returns and empty object when pnpm-workspace.yaml is empty', () => {
      const actual = testIntake(pnpmWorkspace, {
        files: {
          'pnpm-workspace.yaml': [''],
        },
      });

      expect(actual).toEqual(undefined);
    });

    it('returns config when pnpm-workspace.yaml values', () => {
      const config = {
        minimumReleaseAge: 1440,
        minimumReleaseAgeExclude: ['react', 'webpack'],
      };

      const actual = testIntake(pnpmWorkspace, {
        files: {
          'pnpm-workspace.yaml': [dump(config)],
        },
      });

      expect(actual).toEqual({ config });
    });
  });
});
