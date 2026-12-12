import type { KnipConfiguration } from 'knip';

const config: KnipConfiguration = {
  entry: ['src/**/*.test.*'],
  ignoreDependencies: [
    '@all-contributors/cli',
    'cspell-populate-words',
    'prettier',
    'prettier-plugin-sentences-per-line',
    'pretty-quick',
    'remove-dependencies',
    'trash-cli',
  ],
  ignoreExportsUsedInFile: { interface: true, type: true },
  project: ['src/**/*.ts!', '!src/blocks/options.fakes.ts!'],
  treatConfigHintsAsErrors: true,
};

export default config;
