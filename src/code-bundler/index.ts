import * as esbuild from "esbuild-wasm";
import wasmURL from "esbuild-wasm/esbuild.wasm?url";
import { unpkgPathPlugin } from "./plugins/unpkg-path-plugin";
import { fetchPlugin, fileCache } from "./plugins/fetch-plugin";
let initPromise: Promise<void> | null = null;
let lastBundled: string | null = null;
let lastResult: string = "";
const initEsbuild = () => {
  if (!initPromise) {
    initPromise = esbuild.initialize({ wasmURL, worker: true });
  }
  return initPromise;
};
export type BuildError = {
  text: string;
  line: number;
  column: number;
  length: number;
};

type BundleResult = {
  code: string;
  err: string;
  errors: BuildError[];
  dependencies: Record<string, string>;
};
let lastDependencies: Record<string, string> = {};
const getDependencies = async (imports: Set<string>) => {
  const deps: Record<string, string> = {};

  for (const url of imports) {
    const cached = await fileCache.getItem<esbuild.OnLoadResult>(url);
    const match = cached?.resolveDir?.match(/^\/((?:@[^/]+\/)?[^/@]+)@([^/]+)/);
    if (match) deps[match[1]] = `^${match[2]}`;
  }

  return deps;
};
export default async (files: Record<string, string>): Promise<BundleResult> => {
  await initEsbuild();
  const key = JSON.stringify(files);
  if (lastBundled === key) {
    return {
      code: lastResult,
      err: "",
      errors: [],
      dependencies: lastDependencies,
    };
  }
  try {
    const pinned: Record<string, string> =
      JSON.parse(files["package.json"] || "{}").dependencies ?? {};
    const imports = new Set<string>();

    const result = await esbuild.build({
      entryPoints: ["index.js"],
      bundle: true,
      tsconfigRaw: {
        compilerOptions: { importsNotUsedAsValues: "preserve" },
      },
      write: false,
      plugins: [unpkgPathPlugin(files, imports, pinned), fetchPlugin(files)],
      define: { "process.env.NODE_ENV": '"development"' },
      jsx: "automatic",
    });

    const dependencies = await getDependencies(imports);
    lastDependencies = dependencies;
    lastResult = result.outputFiles[0].text;
    lastBundled = key;

    return { code: lastResult, err: "", errors: [], dependencies };
  } catch (err: any) {
    const errors: BuildError[] = (err.errors ?? [])
      .filter((e: any) => e.location && e.location.file === "user:index.tsx")
      .map((e: any) => ({
        text: e.text,
        line: e.location.line,
        column: e.location.column,
        length: e.location.length || 1,
      }));
    console.log("raw:", JSON.stringify(err.errors?.[0]?.location, null, 2));

    return { code: "", err: (err as Error).message, errors, dependencies: {} };
  }
};
export const checkSyntax = async (rawCode: string): Promise<BuildError[]> => {
  await initEsbuild();
  try {
    await esbuild.transform(rawCode, { loader: "tsx" });
    return [];
  } catch (err: any) {
    return (err.errors ?? [])
      .filter((e: any) => e.location)
      .map((e: any) => ({
        text: e.text,
        line: e.location.line,
        column: e.location.column,
        length: e.location.length || 1,
      }));
  }
};
