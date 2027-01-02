import { z } from 'zod';

import { base } from '../base.ts';
import type { BlockWithProps } from './Block.ts';
import { formatTextLines } from './files/formatTextLines.ts';

export interface GitignoreProps {
  ignores?: string[];
}

export const gitignore: BlockWithProps<GitignoreProps> = base.createBlock({
  about: {
    name: 'Gitignore',
    description: 'Adds a .gitignore file to the project.',
  },
  props: {
    ignores: z.array(z.string()).default([]),
  },
  produce: ({ props }) => {
    const { ignores } = props;

    return {
      files: {
        '.gitignore': formatTextLines(['/node_modules', ...ignores].sort()),
      },
    };
  },
});
