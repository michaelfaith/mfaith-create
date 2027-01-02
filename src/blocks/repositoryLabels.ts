import { determineLabelChanges, type OutcomeLabel, zLabel } from 'set-github-repository-labels';
import { z } from 'zod';

import { base } from '../base.ts';
import type { BlockWithProps } from './Block.ts';
import { repositoryLabelsData as repoLabelsData } from './repositoryLabels.data.ts';

export interface RepositoryLabelsProps {
  additionalLabels?: OutcomeLabel[];
}

export const repositoryLabels: BlockWithProps<RepositoryLabelsProps> = base.createBlock({
  about: {
    name: 'Repository Labels',
    description: 'Add a list of labels to the GitHub repository.',
  },
  props: {
    additionalLabels: z.array(zLabel).optional(),
  },
  produce: ({ options, props }) => {
    const { additionalLabels } = props;

    const requiredLabels = new Set(
      additionalLabels ? [...repoLabelsData, ...additionalLabels] : repoLabelsData,
    );

    const changes = determineLabelChanges(options.existingLabels ?? [], Array.from(requiredLabels));
    const requestData = {
      owner: options.owner,
      repo: options.repository,
    };

    return {
      requests: changes.map((change) => {
        switch (change.type) {
          case 'delete':
            return {
              endpoint: 'DELETE /repos/{owner}/{repo}/labels/{name}',
              id: `delete label '${change.name}'`,
              parameters: {
                ...requestData,
                name: change.name,
              },
              type: 'octokit',
            };
          case 'patch':
            return {
              endpoint: 'PATCH /repos/{owner}/{repo}/labels/{name}',
              id: `patch label '${change.originalName}'`,
              parameters: {
                ...requestData,
                color: change.color,
                description: change.description,
                name: change.originalName,
                new_name: change.newName,
              },
              type: 'octokit',
            };
          case 'post':
            return {
              endpoint: 'POST /repos/{owner}/{repo}/labels',
              id: `post label '${change.name}'`,
              parameters: {
                ...requestData,
                color: change.color,
                description: change.description,
                name: change.name,
              },
              type: 'octokit',
            };
        }
      }),
    };
  },
});
