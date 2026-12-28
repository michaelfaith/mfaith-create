import { z } from 'zod';

import { base } from '../base.ts';
import type { BlockWithProps } from './Block.ts';
import { getInstallationSuggestions } from './getInstallationSuggestions.ts';

const appInfoSchema: z.ZodType<AppInfo> = z.object({
  name: z.string(),
  url: z.string(),
});
export interface AppInfo {
  name: string;
  url: string;
}

export interface GithubAppsProps {
  apps?: AppInfo[];
}

export const githubApps: BlockWithProps<GithubAppsProps> = base.createBlock({
  about: {
    name: 'GitHub Apps',
    description: 'Suggests the GitHub apps that need to be enabled for the repository.',
  },
  props: {
    apps: z.array(appInfoSchema).default([]),
  },
  produce({ options, props }) {
    return {
      suggestions: getInstallationSuggestions(
        'enable the GitHub app',
        props.apps.map((app) => `${app.name} (${app.url})`),
        `https://github.com/${options.owner}/${options.repository}/settings/installations`,
      ),
    };
  },
});
