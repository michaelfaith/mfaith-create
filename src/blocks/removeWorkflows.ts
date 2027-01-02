import { z } from 'zod';

import { base } from '../base.ts';
import type { BlockWithProps } from './Block.ts';
import { removeFiles } from './removeFiles.ts';

export interface RemoveWorkflowsProps {
  workflows?: string[] | undefined;
}

export const removeWorkflows: BlockWithProps<RemoveWorkflowsProps> = base.createBlock({
  about: {
    name: 'Remove Workflows',
    description:
      'Removes GitHub Actions workflows that are no longer needed from existing projects.',
  },
  props: {
    workflows: z.array(z.string()).optional(),
  },
  transition: ({ props }) => {
    const { workflows } = props;

    return {
      extensions: [
        removeFiles({
          files: workflows?.map((workflow) => `.github/workflows/${workflow}.{yaml,yml}`),
        }),
      ],
    };
  },
});
