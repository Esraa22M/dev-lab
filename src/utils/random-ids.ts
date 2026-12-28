import type { FileKind } from "../state/types/file-type";

export const randomId = (): string => {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
};
export const findIndexById = (order: string[], id: string): number =>
  order.indexOf(id);
export const INITIAL_CODE = `import React from "react";
import ReactDOM from "react-dom/client";

function App() {
  // your code comes here
  return <div>Write your code here</div>;
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
`;
export const getExt = (path: string) =>
  path.includes(".") ? path.split(".").pop()!.toLowerCase() : "";

export const getFileKind = (path: string): FileKind => {
  const ext = getExt(path);
  if (["tsx", "ts", "jsx", "js", "css", "html", "json"].includes(ext))
    return "code";
  if (ext === "md") return "markdown";
  return "text";
};

export const getLanguage = (path: string) => {
  const ext = getExt(path);
  if (ext === "css") return "css";
  if (ext === "html") return "html";
  if (ext === "json") return "json";
  return "tsx";
};
