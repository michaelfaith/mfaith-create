export function trimPrecedingSlash(filePath: string): string {
  return filePath.replace(/^\.\//, '');
}
