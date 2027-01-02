export const getInstallationSuggestions = (
  description: string,
  entries: string[],
  url: string,
): string[] | undefined =>
  entries.length
    ? [
        [
          `- ${description}`,
          entries.length === 1 ? '' : 's',
          ` on ${url}:\n`,
          entries.map((entry) => `   - ${entry}`).join('\n'),
        ].join(''),
      ]
    : undefined;
