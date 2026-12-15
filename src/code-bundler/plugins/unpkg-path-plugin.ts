import * as esbuild from "esbuild-wasm";
export const unpkgPathPlugin = (files: Record<string, string>) => {
  return {
    name: "unpkg-path-plugin",
    setup(build: esbuild.PluginBuild) {
      /* Handle root entry file of 'index.js' */
      build.onResolve({ filter: /(^index\.js$)/ }, () => {
        return { path: "index.tsx", namespace: "user" };
      });

      build.onResolve({ filter: /^\.+\// }, async (args: any) => {
        if (args.namespace === "user") {
          const resolved = new URL(
            args.path,
            "http://virtual/" + args.importer,
          ).pathname.slice(1);
          const candidates = ["", ".tsx", ".ts", ".jsx", ".js", "/index.tsx"];
          const found = candidates
            .map((ext) => resolved + ext)
            .find((p) => p in files);
          return { namespace: "user", path: found ?? resolved };
        }
        return {
          namespace: "a",
          path: new URL(args.path, "https://unpkg.com" + args.resolveDir + "/")
            .href,
        };
      });

      /* handle main file of module */

      build.onResolve({ filter: /.*/ }, async (args: any) => {
        return {
          namespace: "a",
          path: `https://unpkg.com/${args.path}`,
        };
      });
    },
  };
};
