import { base } from '../base.ts';
import type { BlockWithoutProps } from './Block.ts';
import { eslint } from './eslint.ts';
import { JS_TS_FILES } from './eslint/globs.ts';

export const eslintPreferArrowFunctions: BlockWithoutProps = base.createBlock({
  about: {
    name: 'ESLint Prefer Arrow Functions Plugin',
    description: 'Adds linting to prefer arrow functions over plain functions.',
  },
  produce: () => ({
    extensions: [
      eslint({
        extensions: [
          {
            extends: ['preferArrowFunctions.configs.all'],
            files: JS_TS_FILES,
          },
        ],
        imports: [
          {
            source: 'eslint-plugin-prefer-arrow-functions',
            specifier: 'preferArrowFunctions',
          },
        ],
      }),
    ],
  }),
});
