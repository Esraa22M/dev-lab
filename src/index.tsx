import * as esbuild from "esbuild-wasm";
import { createRoot } from "react-dom/client";
import wasmURL from "esbuild-wasm/esbuild.wasm?url";
import { useState, useEffect, useRef } from "react";
import { unpkgPathPlugin } from "./plugins/unpkg-path-plugin";
import { fetchPlugin } from "./plugins/fetch-plugin";
import CodeEditor from "./components/code-editor";
import "./index.css";
let initPromise: Promise<void> | null = null;
const initEsbuild = () => {
  if (!initPromise) {
    initPromise = esbuild.initialize({ wasmURL, worker: true });
  }
  return initPromise;
};

const App = () => {
  const iframe = useRef<any>("");
  const ref = useRef(false);
  const [input, setInput] = useState("");

  useEffect(() => {
    initEsbuild().then(() => {
      ref.current = true;
    });
  }, []);

  const onClick = async () => {
    if (!ref.current) return;
    iframe.current.srcdoc = html;
    const result = await esbuild.build({
      entryPoints: ["index.js"],
      bundle: true,
      write: false,
      plugins: [unpkgPathPlugin(), fetchPlugin(input)],
      define: { "process.env.NODE_ENV": '"development"' },
    });
    iframe.current.contentWindow.postMessage(result.outputFiles[0].text, "*");
  };
  const html = `
    <html>
      <head></head>
      <body>
        <div id="root"></div>
        <script>
      window.addEventListener('message', (event) => {
        try {
          eval(event.data);
        } catch (err) {
          const root = document.querySelector('#root');
          root.innerHTML = '<div style="color: red;"><h4>Runtime Error</h4>' + err + '</div>';
          console.error(err);
        }
      }, false);
                  
        </script>
      </body>
    </html>
  `;

  return (
    <div>
      <CodeEditor intialValue={input} onChange={(vale) => setInput(vale)} />
      {/* <textarea
        onChange={(e) => {
          setInput(e.target.value);
        }}
        value={input}
      /> */}
      <div>
        <button onClick={onClick}>Submit</button>{" "}
      </div>
      <iframe
        srcDoc={html}
        sandbox="allow-scripts"
        ref={iframe}
        title="preview-code"
      />
    </div>
  );
};

// const html = `
//   <h1>Local Html Document</h1>
// `;
const root = createRoot(document.querySelector("#root")!);
root.render(<App />);
