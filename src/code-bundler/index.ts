import * as esbuild from "esbuild-wasm";
import wasmURL from "esbuild-wasm/esbuild.wasm?url";
import { unpkgPathPlugin } from "./plugins/unpkg-path-plugin";
import { fetchPlugin } from "./plugins/fetch-plugin";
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

type BundleResult = { code: string; err: string; errors: BuildError[] };
export default async (files: Record<string, string>): Promise<BundleResult> => {
  await initEsbuild();
  const key = JSON.stringify(files);

  if (lastBundled === key) return { code: lastResult, err: "", errors: [] };
  try {
    const result = await esbuild.build({
      entryPoints: ["index.js"],
      bundle: true,
      write: false,
      plugins: [unpkgPathPlugin(files), fetchPlugin(files)],
      define: { "process.env.NODE_ENV": '"development"' },
      jsx: "automatic",
    });
    lastBundled = key;
    lastResult = result.outputFiles[0].text;
    return { code: lastResult, err: "", errors: [] };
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

    return { code: "", err: (err as Error).message, errors };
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
