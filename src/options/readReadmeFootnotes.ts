export const indicatorsTemplatedBy: RegExp[] = [
  /> .* This package (?:is|was) (?:based|build|templated) (?:on|with)/,
  /<!-- You can remove this notice/,
];

export const readReadmeFootnotes = async (
  getReadme: () => Promise<string>,
): Promise<string | undefined> => {
  const readme = await getReadme();
  if (!readme) {
    return undefined;
  }

  const indexOfLastTemplatedBy = indicatorsTemplatedBy.reduce((largest, indicator) => {
    const indexOf = indicator.exec(readme)?.index;
    return indexOf ? Math.max(largest, indexOf) : largest;
  }, 0);
  if (!indexOfLastTemplatedBy) {
    return undefined;
  }

  const indexOfNextLine = readme.indexOf('\n', indexOfLastTemplatedBy);

  return readme.slice(indexOfNextLine).trim() || undefined;
};
