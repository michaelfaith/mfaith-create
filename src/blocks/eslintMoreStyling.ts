import { base } from '../base.ts';
import type { BlockWithoutProps } from './Block.ts';
import { eslint } from './eslint.ts';
import { JS_TS_FILES } from './eslint/globs.ts';

export const stylisticComment = "Stylistic concerns that don't interfere with Prettier";

export const eslintMoreStyling: BlockWithoutProps = base.createBlock({
  about: {
    name: 'ESLint More Styling',
    description: 'Enables additional ESLint rules for consistent code style.',
  },
  produce() {
    return {
      extensions: [
        eslint({
          extensions: [
            {
              files: JS_TS_FILES,
              rules: [
                {
                  comment: stylisticComment,
                  entries: {
                    'logical-assignment-operators': [
                      'error',
                      'always',
                      { enforceForIfStatements: true },
                    ],
                    'no-useless-rename': 'error',
                    'object-shorthand': 'error',
                    'operator-assignment': 'error',
                  },
                },
              ],
            },
          ],
        }),
      ],
    };
  },
});
