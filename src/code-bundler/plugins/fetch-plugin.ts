import * as esbuild from "esbuild-wasm";
import axios from "axios";
import localforage from "localforage";

export const fileCache = localforage.createInstance({
  name: "fileCache",
});
export const fetchPlugin = (files: Record<string, string>) => {
  return {
    name: "fetch-plugin",
    setup(build: esbuild.PluginBuild) {
      build.onLoad({ filter: /.*/, namespace: "user" }, (args: any) => {
        // if (args.path.endsWith(".css")) {
        //   const escaped = files[args.path]
        //     .replace(/\\/g, "\\\\")
        //     .replace(/\n/g, "\\n")
        //     .replace(/"/g, '\\"');
        //   return {
        //     loader: "js",
        //     contents: `const style = document.createElement("style");
        //     style.innerText = "${escaped}";
        //     document.head.appendChild(style);`,
        //   };
        // }
        if (args.path.endsWith(".css")) {
          return {
            loader: "js",
            contents: `const style = document.createElement("style");
style.textContent = ${JSON.stringify(files[args.path])};
document.head.appendChild(style);`,
          };
        }
        return { loader: "tsx", contents: files[args.path] };
      });
      build.onLoad({ filter: /.*/ }, async (args: any) => {
        try {
          const cachedItem = await fileCache.getItem<esbuild.OnLoadResult>(
            args.path,
          );
          if (cachedItem) {
            return cachedItem;
          }
        } catch (err) {
          return { errors: [{ text: (err as Error).message }] };
        }
      });
      build.onLoad({ filter: /\.css$/ }, async (args: any) => {
        try {
          const { data, request } = await axios.get(args.path);
          const escaped = data
            .replace(/\\/g, "\\\\")
            .replace(/\n/g, "")
            .replace(/"/g, '\\"')
            .replace(/'/g, "\\'");

          const content = `const style = document.createElement('style');
           style.innerText ='${escaped}';
           document.head.appendChild(style)
        `;
          console.log(args.path);
          //store response in the cache.
          console.log(request, "request:");

          const result: esbuild.OnLoadResult = {
            loader: "jsx",
            contents: content,
            resolveDir: new URL("./", request.responseURL).pathname,
          };
          await fileCache.setItem(args.path, result);
          return result;
        } catch (err) {
          return { errors: [{ text: (err as Error).message }] };
        }
      });

      build.onLoad({ filter: /.*/ }, async (args: any) => {
        /*check if we have already fetched this file.
        and if it is in the cache.
        if it is return it immediately.*/
        try {
          const { data, request } = await axios.get(args.path);

          console.log(args.path);
          //store response in the cache.
          console.log(request, "request:");

          const result: esbuild.OnLoadResult = {
            loader: "jsx",
            contents: data,
            resolveDir: new URL("./", request.responseURL).pathname,
          };
          await fileCache.setItem(args.path, result);
          return result;
        } catch (err) {
          return { errors: [{ text: (err as Error).message }] };
        }
      });
    },
  };
};
