import { useEffect, useMemo, useRef, useState } from "react";
import { updatePackageJson } from "../utils/update-package-json";
import { Group, Panel, Separator } from "react-resizable-panels";
import "./editer-layout.css";
import CodePreview from "./code-preview";
import bundledCode, { type BuildError } from "../code-bundler";
import CodeEditor from "./code-editor";
import type { Editor } from "../state";
import { useAction } from "../hooks/use-action";
import ActionBar from "./action-bar/action-bar";
import { useTypedSelector } from "../hooks/use-typed-selector";
import { checkSyntax } from "../code-bundler";
import FileTabs from "./file-tabs/file-tabs";
import FileTree from "./file-tree/file-tree";
import TextEditor from "./text-editor/text-editor";
import { ActivityBar } from "./activity-bar/activity-bar";
import { getFileKind, getLanguage } from "../utils/random-ids";
type BundleResult = { code: string; err: string; errors: BuildError[] };
interface EditorLayoutProps {
  editor: Editor;
}

const items = [{ id: "files", label: "Files", icon: "fa-regular fa-copy" }];
export const EditorLayout: React.FC = () => {
  const { files, activePath } = useTypedSelector((state) => state.files);
  const content = activePath ? (files[activePath] ?? "") : "";
  const [isDragging, setIsDragging] = useState(false);
  const [bundledC, setCode] = useState<BundleResult>({
    code: "",
    err: "",
    errors: [],
  });
  const [activeSidebar, setActiveSidebar] = useState<string | null>("files");
  const onSelectActivity = (id: string) =>
    setActiveSidebar((current) => (current === id ? null : id));
  const [errors, setErrors] = useState<BuildError[]>([]);
  const { updateFile, createFile, openFile } = useAction();
  const isMarkdown = activePath?.endsWith(".md") ?? false;
  const kind = activePath ? getFileKind(activePath) : null;

  const codeFiles = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(files).filter(
          ([p]) => p === "package.json" || /\.(tsx?|jsx?|css)$/.test(p),
        ),
      ),
    [files],
  );
  const skipSyntax = /\.(css|html|json)$/.test(activePath ?? "");
  useEffect(() => {
    if (kind !== "code" || skipSyntax) {
      setErrors([]);
      return;
    }
    let cancelled = false;

    checkSyntax(content).then((errs) => {
      if (!cancelled) setErrors(errs);
    });

    return () => {
      cancelled = true;
    };
  }, [content, kind, skipSyntax]);
  const startDrag = () => {
    setIsDragging(true);
    window.addEventListener("pointerup", () => setIsDragging(false), {
      once: true,
    });
  };
  useEffect(() => {
    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        const { code, err, errors, dependencies } =
          await bundledCode(codeFiles);
        if (cancelled) return;

        setCode({ code, err, errors });
        if (err) return;

        const next = updatePackageJson(codeFiles, dependencies);

        if (next !== codeFiles) {
          updateFile("package.json", next["package.json"]);
        }
      } catch (err) {
        if (!cancelled) setCode({ code: "", err: String(err), errors: [] });
      }
    }, 800);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [codeFiles]);
  const verticalHandle = {
    width: 1,
    background: isDragging ? "#3b82f6" : "#e9e0e0",
  };
  console.log(activePath, kind, getLanguage(activePath ?? ""));
  return (
    <div style={{ height: "100vh", background: "#1e1e1e" }} className="flex">
      <div className="flex h-screen border-r border-bg-white/20">
        <ActivityBar
          items={items}
          activeId={activeSidebar}
          onSelect={onSelectActivity}
        />
      </div>
      <div className="min-w-0 flex-1">
        <Group orientation="horizontal" style={{ height: "100%" }}>
          <>
            {activeSidebar === "files" && (
              <Panel defaultSize="15%" minSize="10%">
                <FileTree />
              </Panel>
            )}
          </>
          <Separator style={verticalHandle} />
          <Panel defaultSize="50%" minSize="20%">
            <div className="relative h-full">
              <FileTabs />

              {/* <ActionBar id={editor.id} /> */}
              {kind === "markdown" && <TextEditor key={activePath} />}
              {kind === "code" && (
                <CodeEditor
                  language={getLanguage(activePath ?? "")}
                  intialValue={content}
                  path={activePath ?? "untitled.tsx"}

                  onChange={(vale) => {
                    if (activePath) updateFile(activePath, vale);
                  }}
                  errors={errors}
                />
              )}
              {kind === "text" && (
                <textarea
                  key={activePath}
                  value={content}
                  onChange={(e) =>
                    activePath && updateFile(activePath, e.target.value)
                  }
                  className="h-full w-full resize-none bg-transparent p-3 font-mono text-sm text-cream outline-none"
                />
              )}
              {kind === null && (
                <div className="flex h-full items-center justify-center text-cream/50">
                  Open a file to start editing.
                </div>
              )}
            </div>
          </Panel>
          <Separator onPointerDown={startDrag} style={verticalHandle} />

          {!isMarkdown && (
            <CodePreview
              bundledCode={bundledC.code}
              error={bundledC.err}
              html={files["index.html"]}
            />
          )}
        </Group>
      </div>
    </div>
  );
};
