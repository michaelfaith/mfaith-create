export const swallowError = <T>(value: Error | T): T | undefined =>
  value instanceof Error ? undefined : value;
