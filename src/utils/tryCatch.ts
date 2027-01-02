export const tryCatch = <T>(task: () => T | undefined): T | undefined => {
  try {
    return task();
  } catch {
    return undefined;
  }
};
