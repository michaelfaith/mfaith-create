const startUsage = '## Usage';

export const readReadmeUsage = async (
  getReadme: () => Promise<string>,
): Promise<string | undefined> => {
  const readme = await getReadme();

  const indexOfUsage = readme.indexOf(startUsage);
  if (indexOfUsage === -1) {
    return undefined;
  }

  const offset = indexOfUsage + startUsage.length;
  const indexOfNextKnownHeading = readme
    .slice(offset)
    .search(/## (?:Development|Contributing|Contributors)/);
  if (indexOfNextKnownHeading === -1) {
    return readme.slice(offset) || undefined;
  }

  const usage = readme.slice(offset, indexOfNextKnownHeading + offset).trim();

  return usage || undefined;
};
