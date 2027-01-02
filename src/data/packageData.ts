import packageData from '../../package.json' with { type: 'json' };

export { packageData };

export const getPackageDependencies = (...names: string[]): Record<string, string> =>
  Object.fromEntries(
    names.map((name) => {
      return [name, getPackageDependency(name)];
    }),
  );

export const getPackageDevDependencies = (...names: string[]): Record<string, string> =>
  Object.fromEntries(
    names.map((name) => {
      return [name, getVersionForDevDependency(name)];
    }),
  );

const getPackageDependency = (name: string): string => {
  const version = getPackageInner('devDependencies', name) ?? getPackageInner('dependencies', name);

  if (!version) {
    throw new Error(`'${name}' is neither in package.json's dependencies nor its devDependencies.`);
  }

  return version;
};

const getVersionForDevDependency = (name: string): string =>
  getPackageDependency(name).replace(/^[\^~]/, '');

const getPackageInner = (
  key: 'dependencies' | 'devDependencies',
  name: string,
): string | undefined => {
  const inner: Partial<Record<string, string>> = packageData[key];

  return inner[name];
};
