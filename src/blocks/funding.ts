import { base } from '../base.ts';
import type { BlockWithoutProps } from './Block.ts';
import { formatYaml } from './files/formatYaml.ts';
import { removeFiles } from './removeFiles.ts';

export const funding: BlockWithoutProps = base.createBlock({
  about: {
    name: 'Funding',
    description: 'Adds a FUNDING.yml file to show sponsorship options on the GitHub repository.',
  },
  produce: ({ options }) => ({
    files: {
      '.github': {
        'FUNDING.yml': options.funding && formatYaml({ github: options.funding }),
      },
    },
  }),
  transition: () => ({
    extensions: [
      removeFiles({
        files: ['.github/FUNDING.yaml'],
      }),
    ],
  }),
});
