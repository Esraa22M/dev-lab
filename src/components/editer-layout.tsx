import { useEffect, useRef, useState } from "react";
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
type BundleResult = { code: string; err: string; errors: BuildError[] };
interface EditorLayoutProps {
  editor: Editor;
}

export const EditorLayout: React.FC = () => {
  const { files, activePath } = useTypedSelector((state) => state.files);
  const content = activePath ? (files[activePath] ?? "") : "";
  const [isDragging, setIsDragging] = useState(false);
  const [bundledC, setCode] = useState<BundleResult>({
    code: "",
    err: "",
    errors: [],
  });
  const [errors, setErrors] = useState<BuildError[]>([]);
  const { updateFile, createFile, openFile } = useAction();

  useEffect(() => {
    let cancelled = false;

    checkSyntax(content).then((errs) => {
      if (!cancelled) setErrors(errs);
    });

    return () => {
      cancelled = true;
    };
  }, [content]);
  const startDrag = () => {
    setIsDragging(true);
    window.addEventListener("pointerup", () => setIsDragging(false), {
      once: true,
    });
  };
  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const { code, err, errors } = await bundledCode(files);
        setCode({ code, err, errors });
      } catch (err) {
        setCode({ code: "", err: String(err), errors: [] });
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [files]);
  const verticalHandle = {
    width: 1,
    background: isDragging ? "#3b82f6" : "#e9e0e0",
  };

  return (
    <div style={{ height: "100vh", background: "#1e1e1e" }}>
      // فوق الـ CodeEditor مؤقتاً، هنشيله لما نعمل الـ tabs
      <div>
        <button
          onClick={() => {
            // prompt مؤقت لحد ما نعمل input حقيقي في الـ file tree
            const name = prompt("File name (e.g. Button.tsx)");
            // لو اليوزر داس cancel أو سابه فاضي، منعملش حاجة
            if (name) createFile(name);
          }}
        >
          New File
        </button>
        <button onClick={() => openFile("index.tsx")}>index.tsx</button>
        <button onClick={() => openFile("App.tsx")}>App.tsx</button>
      </div>
      <Group orientation="horizontal" style={{ height: "100%" }}>
        <Panel defaultSize="50%" minSize="20%">
          <div className="relative h-full">
            {/* <ActionBar id={editor.id} /> */}
            <CodeEditor
              intialValue={content}
              path={activePath ?? "untitled.tsx"}

              onChange={(vale) => {
                if (activePath) updateFile(activePath, vale);
              }}
              errors={errors}
            />
          </div>
        </Panel>
        <Separator onPointerDown={startDrag} style={verticalHandle} />

        <CodePreview bundledCode={bundledC.code} error={bundledC.err} />
      </Group>
    </div>
  );
};
