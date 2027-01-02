import type { TakeInput } from 'bingo';
import { inputFromOctokit } from 'input-from-octokit';

export const readRulesetId = async (
  take: TakeInput,
  getOwner: () => Promise<string | undefined>,
  getRepository: () => Promise<string | undefined>,
): Promise<string | undefined> => {
  const [owner, repository] = await Promise.all([getOwner(), getRepository()]);

  const rulesets =
    owner && repository
      ? ((await take(inputFromOctokit, {
          endpoint: 'GET /repos/{owner}/{repo}/rulesets',
          options: {
            owner,
            repo: repository,
          },
        })) as undefined | { id: string; name: string }[])
      : undefined;

  return rulesets?.find((ruleset) => ruleset.name === 'Branch protection for main')?.id;
};
