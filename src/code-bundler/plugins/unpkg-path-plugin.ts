import * as esbuild from "esbuild-wasm";

export const unpkgPathPlugin = (
  files: Record<string, string>,
  imports: Set<string>,
  pinned: Record<string, string>,
) => {
  return {
    name: "unpkg-path-plugin",
    setup(build: esbuild.PluginBuild) {
      /* Handle root entry file of 'index.js' */
      build.onResolve({ filter: /(^index\.js$)/ }, () => {
        return { path: "index.tsx", namespace: "user" };
      });

      // "./x" و "../x" و "." و ".."
      build.onResolve({ filter: /^\.\.?(\/|$)/ }, (args: any) => {
        if (args.namespace === "user") {
          const resolved = decodeURIComponent(
            new URL(args.path, "http://virtual/" + args.importer).pathname,
          )
            .slice(1)
            .replace(/\/$/, "");

          const candidates = [
            "",
            ".tsx",
            ".ts",
            ".jsx",
            ".js",
            "/index.tsx",
            "/index.ts",
            "/index.jsx",
            "/index.js",
          ];
          // لو في الـ root يبقى "index.tsx" من غير "/" في الأول
          const found = candidates
            .map((ext) => (resolved + ext).replace(/^\//, ""))
            .find((p) => p in files);

          if (!found) {
            return {
              errors: [
                {
                  text: `Cannot find file "${args.path}" imported from "${args.importer}"`,
                },
              ],
            };
          }
          return { namespace: "user", path: found };
        }

        return {
          namespace: "a",
          path: new URL(args.path, "https://unpkg.com" + args.resolveDir + "/")
            .href,
        };
      });

      build.onResolve({ filter: /^https?:\/\// }, (args: any) => {
        return { namespace: "a", path: args.path };
      });

      /* handle main file of module */
      build.onResolve({ filter: /.*/ }, (args: any) => {
        const [, name, subpath = ""] =
          args.path.match(/^((?:@[^/]+\/)?[^/]+)(\/.*)?$/) ?? [];
        const version = pinned[name];
        const path = version
          ? `https://unpkg.com/${name}@${version}${subpath}`
          : `https://unpkg.com/${args.path}`;

        if (args.namespace === "user") imports.add(path);

        return { namespace: "a", path };
      });
    },
  };
};
