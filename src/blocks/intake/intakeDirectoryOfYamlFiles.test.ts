import { describe, expect, it } from 'vitest';

import { intakeDirectoryOfYamlFiles } from './intakeDirectoryOfYamlFiles.ts';

describe(intakeDirectoryOfYamlFiles, () => {
  it('returns an empty object for an empty directory', () => {
    const actual = intakeDirectoryOfYamlFiles({});

    expect(actual).toEqual({});
  });

  it('loads YAML files and keeps their paths as keys', () => {
    const actual = intakeDirectoryOfYamlFiles({
      'config.yaml': ['name: example\ncount: 3'],
      'metadata.yml': ['enabled: true'],
    });

    expect(actual).toEqual({
      'config.yaml': { name: 'example', count: 3 },
      'metadata.yml': { enabled: true },
    });
  });

  it('recursively flattens nested directories into file paths', () => {
    const actual = intakeDirectoryOfYamlFiles({
      '.github': {
        workflows: {
          'ci.yaml': ['name: CI'],
        },
      },
      'root.yaml': ['enabled: true'],
    });

    expect(actual).toEqual({
      '.github/workflows/ci.yaml': { name: 'CI' },
      'root.yaml': { enabled: true },
    });
  });

  it('joins file paths to the provided parent path', () => {
    const actual = intakeDirectoryOfYamlFiles(
      {
        nested: {
          'config.yaml': ['value: 1'],
        },
      },
      'project',
    );

    expect(actual).toEqual({
      'project/nested/config.yaml': { value: 1 },
    });
  });

  it('returns undefined for files with invalid YAML without omitting their paths', () => {
    const actual = intakeDirectoryOfYamlFiles({
      'invalid.yaml': ['{'],
      'valid.yaml': ['value: 1'],
    });

    expect(actual).toEqual({
      'invalid.yaml': undefined,
      'valid.yaml': { value: 1 },
    });
  });

  it('preserves YAML scalar, sequence, and null values', () => {
    const actual = intakeDirectoryOfYamlFiles({
      'scalar.yaml': ['hello'],
      'sequence.yaml': ['- first\n- second'],
      'null.yaml': ['null'],
    });

    expect(actual).toEqual({
      'scalar.yaml': 'hello',
      'sequence.yaml': ['first', 'second'],
      'null.yaml': null,
    });
  });

  it('does not add entries for empty nested directories', () => {
    const actual = intakeDirectoryOfYamlFiles({
      empty: {},
      nested: {
        stillEmpty: {},
      },
    });

    expect(actual).toEqual({});
  });

  it('excludes files with undefined file entries', () => {
    const actual = intakeDirectoryOfYamlFiles({
      'undefined.yaml': undefined,
      'valid.yaml': ['value: 1'],
    });

    expect(actual).toEqual({
      'valid.yaml': { value: 1 },
    });
  });
});
