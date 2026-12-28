export const toPaths = (parts: string[]) =>
  parts.map((_, i) => parts.slice(0, i + 1).join("/"));

export const addFolders = (state: { folders: string[] }, paths: string[]) => {
  state.folders ??= [];
  paths.forEach((p) => {
    if (!state.folders.includes(p)) state.folders.push(p);
  });
};
export const parentOf = (path: string) =>
  path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "";

export const baseName = (path: string) => path.slice(path.lastIndexOf("/") + 1);
