export const updatePackageJson = (
  files: Record<string, string>,
  dependencies: Record<string, string>,
): Record<string, string> => {
  const pkg = JSON.parse(files["package.json"] || "{}");
  const current: Record<string, string> = pkg.dependencies ?? {};

  const names = Object.keys(dependencies);
  const isSame =
    names.length === Object.keys(current).length &&
    names.every((name) => current[name] === dependencies[name]);

  if (isSame) return files;
  if (files["package.json"] && isSame) return files;
  return {
    ...files,
    "package.json": JSON.stringify({ ...pkg, dependencies }, null, 2),
  };
};
