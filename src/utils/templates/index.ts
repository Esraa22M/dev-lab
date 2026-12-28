export const INDEX_TSX = `import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Cannot find #root element in index.html");
}

createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`;

export const APP_TSX = `export default function App() {
  return <h1>Hello from Dev Lab</h1>;
}
`;
export const INDEX_CSS = `body {
  font-family: sans-serif;
  margin: 0;
  padding: 1rem;
}
`;
export const README_MD = `# My project

Write your notes here.
`;

export const INDEX_HTML = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My project</title>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>
`;
export const DEFAULT_PACKAGE_JSON = JSON.stringify(
  {
    name: "my-react-app",
    dependencies: {
      react: "^19.0.0",
      "react-dom": "^19.0.0",
    },
  },
  null,
  2,
);
export const TEMPLATE_FILES: Record<string, string> = {
  "index.html": INDEX_HTML,
  "index.tsx": INDEX_TSX,
  "App.tsx": APP_TSX,
  "index.css": INDEX_CSS,
  "README.md": README_MD,
  "package.json": DEFAULT_PACKAGE_JSON,
};
