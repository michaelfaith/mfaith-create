import { base } from '../base.ts';
import type { BlockWithoutProps } from './Block.ts';
import { eslint } from './eslint.ts';

export const eslintYml: BlockWithoutProps = base.createBlock({
  about: {
    name: 'ESLint YML Plugin',
    description: 'Adds linting for YAML files, including file extensions and sorting.',
  },
  produce() {
    return {
      extensions: [
        eslint({
          extensions: [
            {
              extends: ['yml.configs.standard', 'yml.configs.prettier'],
              files: ['**/*.{yml,yaml}'],
              rules: {
                'yml/file-extension': ['error', { extension: 'yml' }],
                'yml/sort-sequence-values': [
                  'error',
                  {
                    order: { type: 'asc' },
                    pathPattern: '^.*$',
                  },
                ],
              },
            },
            {
              files: ['pnpm-workspace.yaml'],
              rules: {
                'yml/file-extension': 'off',
                'yml/sort-keys': ['error', { order: { type: 'asc' }, pathPattern: '^.*$' }],
              },
            },
          ],
          imports: [{ source: 'eslint-plugin-yml', specifier: 'yml' }],
        }),
      ],
    };
  },
});
