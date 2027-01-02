import { CachedFactory } from 'cached-factory';
import { coerce, isGreaterThan, normalize } from 'verkit';

import type { WorkflowsVersions } from '../../Options.ts';

const semverCoercions = new CachedFactory((version: string) => {
  const semver = coerce(version);
  return semver ? (normalize(semver) ?? '0.0.0') : '0.0.0';
});

/**
 * Resolves a version for a GitHub Action based on the detected versions in workflowsVersions, falling back to the provided version if no detected version is found.
 * @param action The name of the action
 * @param version The fallback version if no versions were detected (or provided) in options for this action.
 * @param workflowsVersions The set of action versions that were detected on initial read.
 * @param preferHash Whether to prefer hashes for the version, if available. Composite actions should still have hashes, while workflows should not (actions.lock has them now).
 */
export const resolveUses = (
  action: string,
  version: string,
  workflowsVersions?: WorkflowsVersions,
  preferHash = false,
): string => {
  if (!workflowsVersions || !(action in workflowsVersions)) {
    return `${action}@${version}`;
  }

  const workflowVersions = workflowsVersions[action];

  const biggestVersion = Object.keys(workflowVersions).reduce(
    (highestVersion, potentialVersion) =>
      isGreaterThan(semverCoercions.get(potentialVersion), semverCoercions.get(highestVersion))
        ? potentialVersion
        : highestVersion,
    version,
  );

  if (!(biggestVersion in workflowVersions)) {
    return `${action}@${biggestVersion}`;
  }

  const atBiggestVersion = workflowVersions[biggestVersion];

  return atBiggestVersion.hash && preferHash
    ? `${action}@${atBiggestVersion.hash} # ${biggestVersion}`
    : `${action}@${biggestVersion}`;
};
