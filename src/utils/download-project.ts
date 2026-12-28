import JSZip from "jszip";

export const downloadProject = async (
  name: string,
  files: Record<string, string>,
  folders: string[] = [],
) => {
  const out = { ...files };

  let pkg: any = {};
  try {
    pkg = JSON.parse(files["package.json"] || "{}");
  } catch {
    // لو package.json بايظ هنعمل واحد جديد
  }
  const reactVersion =
    pkg.dependencies?.react ?? pkg.dependencies?.["react-dom"] ?? "^18.3.1";

  out["package.json"] = JSON.stringify(
    {
      ...pkg,
      name: pkg.name || "my-project",
      private: true,
      scripts: { ...pkg.scripts, dev: "vite", build: "vite build" },
      dependencies: {
        react: reactVersion,
        "react-dom": reactVersion,
        ...pkg.dependencies,
      },
      devDependencies: {
        ...pkg.devDependencies,
        vite: "^6.0.0",
        "@vitejs/plugin-react": "^4.3.4",
      },
    },
    null,
    2,
  );

  if (!Object.keys(out).some((p) => /^vite\.config\./.test(p))) {
    out["vite.config.mjs"] = `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({ plugins: [react()] });
`;
  }

  // Vite محتاج index.html يشاور على index.tsx
  const html = (
    out["index.html"] ??
    '<!DOCTYPE html>\n<body>\n<div id="root"></div>\n</body>'
  ).replace(
    /<script[^>]+src=["']\.?\/?index\.(js|tsx)["'][^>]*>\s*<\/script>/g,
    "",
  );
  const script = '<script type="module" src="/index.tsx"></script>';
  out["index.html"] = html.includes("</body>")
    ? html.replace("</body>", `${script}\n</body>`)
    : `${html}\n${script}`;

  const zip = new JSZip();
  folders.forEach((folder) => zip.folder(folder));
  Object.entries(out).forEach(([path, content]) => zip.file(path, content));

  const url = URL.createObjectURL(await zip.generateAsync({ type: "blob" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${name.replace(/[\\/:*?"<>|]/g, "-")}.zip`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
