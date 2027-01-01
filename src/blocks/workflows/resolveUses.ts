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
 * @param fallbackHash The commit hash of the fallback version. Providing it makes hashes preferred for the version, if available. Composite actions should still have hashes, while workflows should not (actions.lock has them now).
 */
export function resolveUses(
  action: string,
  version: string,
  workflowsVersions?: WorkflowsVersions,
  fallbackHash?: string,
): string {
  const fallback = fallbackHash ? `${action}@${fallbackHash} # ${version}` : `${action}@${version}`;

  if (!workflowsVersions || !(action in workflowsVersions)) {
    return fallback;
  }

  const workflowVersions = workflowsVersions[action];

  const biggestVersion = Object.keys(workflowVersions).reduce(
    (highestVersion, potentialVersion) =>
      isGreaterThan(semverCoercions.get(potentialVersion), semverCoercions.get(highestVersion))
        ? potentialVersion
        : highestVersion,
    version,
  );

  if (biggestVersion === version) {
    return fallback;
  }

  const atBiggestVersion = workflowVersions[biggestVersion];

  return atBiggestVersion.hash && fallbackHash
    ? `${action}@${atBiggestVersion.hash} # ${biggestVersion}`
    : `${action}@${biggestVersion}`;
}
