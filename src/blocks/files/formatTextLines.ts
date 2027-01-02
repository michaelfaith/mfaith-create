export const formatTextLines = (lines: (string | undefined)[]): string =>
  [...lines.filter(Boolean), ''].join('\n');
