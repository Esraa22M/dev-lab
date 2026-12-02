import * as esbuild from "esbuild-wasm";
import { createRoot } from "react-dom/client";
import wasmURL from "esbuild-wasm/esbuild.wasm?url";
import { useState, useEffect, useRef } from "react";
import { unpkgPathPlugin } from "./plugins/unpkg-path-plugin";
import { fetchPlugin } from "./plugins/fetch-plugin";
import CodeEditor from "./components/code-editor";
import "./index.css";
import CodePreview from "./components/code-preview";
let initPromise: Promise<void> | null = null;
const initEsbuild = () => {
  if (!initPromise) {
    initPromise = esbuild.initialize({ wasmURL, worker: true });
  }
  return initPromise;
};

const App = () => {
  const ref = useRef(false);
  const [input, setInput] = useState("");
  const lastBundled = useRef<String | null>(null);
  const [code, setCode] = useState<any>("");
  useEffect(() => {
    initEsbuild().then(() => {
      ref.current = true;
    });
  }, []);

  const onClick = async () => {
    if (!ref.current) return;
    try {
      if (lastBundled.current === input) return;
      const result = await esbuild.build({
        entryPoints: ["index.js"],
        bundle: true,
        write: false,
        plugins: [unpkgPathPlugin(), fetchPlugin(input)],
        define: { "process.env.NODE_ENV": '"development"' },
      });
      lastBundled.current = input;
      console.log("2. bundled:", result.outputFiles[0].text.slice(0, 200));
      setCode(result.outputFiles[0].text);
    } catch (err) {
      console.error("build failed:", err);
    }
  };

  return (
    <div>
      <CodeEditor intialValue={input} onChange={(vale) => setInput(vale)} />
      <div>
        <button onClick={onClick}>Submit</button>
      </div>
      <CodePreview bundledCode={code} />
    </div>
  );
};

const root = createRoot(document.querySelector("#root")!);
root.render(<App />);
