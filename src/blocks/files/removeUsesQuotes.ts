export const removeUsesQuotes = (original: string): string =>
  original.replaceAll(/ uses: '.+'/gu, (line) => line.replaceAll("'", ''));
