import sortKeys from 'sort-keys';
import { z } from 'zod';

import { base } from '../base.ts';
import type { BlockWithProps } from './Block.ts';
import { formatYaml } from './files/formatYaml.ts';
import { intakeFileAsYaml } from './intake/intakeFileAsYaml.ts';

const pnpmWorkspaceSchema = z.looseObject({
  allowBuilds: z.record(z.string(), z.boolean()).optional(),
  overrides: z.record(z.string(), z.string()).optional(),
  permissions: z
    .record(
      z.string(),
      z.object({
        build: z.boolean().optional(),
        skills: z.union([z.boolean(), z.array(z.string())]).optional(),
      }),
    )
    .optional(),
  trustPolicy: z.union([z.literal('off'), z.literal('no-downgrade')]).optional(),
});
export interface PnpmWorkspace {
  [x: string]: unknown;
  allowBuilds?: Record<string, boolean> | undefined;
  overrides?: Record<string, string> | undefined;
  permissions?:
    | Record<string, { build?: boolean | undefined; skills?: boolean | string[] | undefined }>
    | undefined;
  trustPolicy?: 'off' | 'no-downgrade' | undefined;
}

export interface PnpmWorkspaceProps {
  /**
   * Dependencies whose agent skills should be linked, unless `config` already decides.
   */
  approveSkills?: string[] | undefined;
  config?: PnpmWorkspace;
}

export const pnpmWorkspace: BlockWithProps<PnpmWorkspaceProps> = base.createBlock({
  about: {
    name: 'pnpm Workspace',
    description: 'Creates a Workspace configuration file for pnpm.',
  },
  props: {
    approveSkills: z.array(z.string()).default([]),
    config: pnpmWorkspaceSchema.optional(),
  },
  intake: ({ files }) => {
    const existingWorkspace = intakeFileAsYaml(files, ['pnpm-workspace.yaml']) as
      | PnpmWorkspace
      | undefined;
    if (!existingWorkspace) {
      return undefined;
    }

    return {
      config: existingWorkspace,
    };
  },
  produce: ({ props }) => {
    const { approveSkills, config } = props;

    // Existing decisions are spread last, so that skills a user has declined stay declined.
    const permissions = {
      ...config?.permissions,
      ...Object.fromEntries(
        approveSkills.map((name) => [name, { skills: true, ...config?.permissions?.[name] }]),
      ),
    };

    return {
      files: {
        'pnpm-workspace.yaml': formatYaml(
          sortKeys({
            trustPolicy: 'no-downgrade',
            ...config,
            ...(approveSkills.length && { permissions: sortKeys(permissions) }),
          }),
        ),
      },
    };
  },
});
