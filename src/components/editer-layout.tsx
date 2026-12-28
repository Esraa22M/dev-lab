import { useEffect, useMemo, useState } from "react";
import { ExternalLink, PanelRightClose, PanelRightOpen } from "lucide-react";
import { Group, Panel, Separator } from "react-resizable-panels";
import "./editer-layout.css";
import CodePreview from "./code-preview";
import CodeEditor from "./code-editor";
import FileTabs from "./file-tabs/file-tabs";
import FileTree from "./file-tree/file-tree";
import TextEditor from "./text-editor/text-editor";
import { ActivityBar } from "./activity-bar/activity-bar";
import bundledCode, { checkSyntax, type BuildError } from "../code-bundler";
import { useAction } from "../hooks/use-action";
import { useCanEdit } from "../hooks/use-can-edit";
import { useTypedSelector } from "../hooks/use-typed-selector";
import { openExternal, updateExternal } from "../utils/external-preview";
import { getFileKind, getLanguage } from "../utils/random-ids";
import { updatePackageJson } from "../utils/update-package-json";

type BundleResult = { code: string; err: string; errors: BuildError[] };

const items = [{ id: "files", label: "Files", icon: "fa-regular fa-copy" }];
const iconButton =
  "rounded p-1.5 text-cream/60 hover:bg-white/10 hover:text-cream";

export const EditorLayout: React.FC = () => {
  const { files, activePath } = useTypedSelector((state) => state.files);
  const content = activePath ? (files[activePath] ?? "") : "";
  const [isDragging, setIsDragging] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [bundle, setBundle] = useState<BundleResult>({
    code: "",
    err: "",
    errors: [],
  });
  const [activeSidebar, setActiveSidebar] = useState<string | null>("files");
  const [errors, setErrors] = useState<BuildError[]>([]);
  const { updateFile } = useAction();
  const canEdit = useCanEdit();
  const kind = activePath ? getFileKind(activePath) : null;
  const previewVisible = showPreview && !activePath?.endsWith(".md");

  const onSelectActivity = (id: string) =>
    setActiveSidebar((current) => (current === id ? null : id));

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

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const { code, err, errors, dependencies } =
          await bundledCode(codeFiles);
        if (cancelled) return;
        setBundle({ code, err, errors });
        if (err) return;

        const next = updatePackageJson(codeFiles, dependencies);
        if (next !== codeFiles) {
          updateFile("package.json", next["package.json"]);
        }
      } catch (err) {
        if (!cancelled) setBundle({ code: "", err: String(err), errors: [] });
      }
    }, 800);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [codeFiles]);

  // التاب الخارجي يتحدث حتى لو الـ preview مقفول
  useEffect(() => {
    updateExternal(bundle.code, bundle.err, files["index.html"]);
  }, [bundle.code, bundle.err, files["index.html"]]);

  const startDrag = () => {
    setIsDragging(true);
    window.addEventListener("pointerup", () => setIsDragging(false), {
      once: true,
    });
  };

  const verticalHandle = {
    width: 1,
    background: isDragging ? "#3b82f6" : "#e9e0e0",
  };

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
          {activeSidebar === "files" && (
            <>
              <Panel id="files" defaultSize="15%" minSize="10%">
                <FileTree />
              </Panel>
              <Separator style={verticalHandle} />
            </>
          )}

          <Panel id="editor" defaultSize="50%" minSize="20%">
            <div className="flex h-full flex-col">
              <div className="flex items-center bg-ink-950">
                <div className="min-w-0 flex-1">
                  <FileTabs />
                </div>
                <button
                  title={showPreview ? "Close preview" : "Open preview"}
                  onClick={() => setShowPreview((v) => !v)}
                  className={iconButton}
                >
                  {showPreview ? (
                    <PanelRightClose size={16} />
                  ) : (
                    <PanelRightOpen size={16} />
                  )}
                </button>
                <button
                  title="Open in new tab"
                  onClick={() =>
                    openExternal(bundle.code, bundle.err, files["index.html"])
                  }
                  className={iconButton}
                >
                  <ExternalLink size={16} />
                </button>
              </div>

              <div className="min-h-0 flex-1">
                {kind === "markdown" && <TextEditor key={activePath} />}
                {kind === "code" && (
                  <CodeEditor
                    language={getLanguage(activePath ?? "")}
                    intialValue={content}
                    path={activePath ?? "untitled.tsx"}
                    onChange={(value) => {
                      if (activePath) updateFile(activePath, value);
                    }}
                    errors={errors}
                  />
                )}
                {kind === "text" && (
                  <textarea
                    key={activePath}
                    value={content}
                    readOnly={!canEdit}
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
            </div>
          </Panel>

          {previewVisible && (
            <>
              <Separator onPointerDown={startDrag} style={verticalHandle} />
              <CodePreview
                bundledCode={bundle.code}
                error={bundle.err}
                html={files["index.html"]}
              />
            </>
          )}
        </Group>
      </div>
    </div>
  );
};
