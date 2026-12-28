import { base } from '../base.ts';
import { getPackageDependencies } from '../data/packageData.ts';
import type { BlockWithoutProps } from './Block.ts';
import { packageJson } from './packageJson.ts';
import { vitest } from './vitest.ts';

const setupFile = 'console-fail-test/setup';

export const consoleFailTest: BlockWithoutProps = base.createBlock({
  about: {
    name: 'Console Fail Test',
    description: 'Makes tests fail when they unexpectedly write to the console.',
  },
  produce() {
    return {
      extensions: [
        packageJson({
          properties: {
            devDependencies: getPackageDependencies('console-fail-test'),
          },
        }),
        vitest({
          setupFiles: [setupFile],
        }),
      ],
    };
  },
});
