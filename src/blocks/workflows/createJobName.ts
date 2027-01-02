export const createJobName = (label: string): string =>
  label.replaceAll(/[?()]/g, '').replaceAll(' ', '_').toLowerCase();
