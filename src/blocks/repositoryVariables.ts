import { z } from 'zod';

import { base } from '../base.ts';
import type { BlockWithProps } from './Block.ts';
import { getInstallationSuggestions } from './getInstallationSuggestions.ts';

const variableSchema: z.ZodType<Variable> = z.object({
  description: z.string(),
  name: z.string(),
});
export interface Variable {
  description: string;
  name: string;
}

export interface BlockRepositoryVariablesProps {
  variables?: Variable[];
}

export const blockRepositoryVariables: BlockWithProps<BlockRepositoryVariablesProps> =
  base.createBlock({
    about: {
      name: 'Repository Variables',
      description: 'Suggests the GitHub Actions variables that need to be populated.',
    },
    props: {
      variables: z.array(variableSchema).default([]),
    },
    produce({ options, props }) {
      return {
        suggestions: getInstallationSuggestions(
          'populate the variable',
          props.variables.map((variable) => `${variable.name} (${variable.description})`),
          `https://github.com/${options.owner}/${options.repository}/settings/variables/actions`,
        ),
      };
    },
  });
