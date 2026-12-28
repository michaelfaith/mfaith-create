import { base } from '../base.ts';
import type { BlockWithoutProps } from './Block.ts';
import { prettier } from './prettier.ts';

export const prettierPluginSentencesPerLine: BlockWithoutProps = base.createBlock({
  about: {
    name: 'Prettier Plugin Sentences Per Line',
    description:
      'Adds a Prettier plugin that puts each sentence in Markdown files on its own line.',
  },
  produce() {
    return {
      extensions: [
        prettier({
          plugins: ['prettier-plugin-sentences-per-line'],
        }),
      ],
    };
  },
});
