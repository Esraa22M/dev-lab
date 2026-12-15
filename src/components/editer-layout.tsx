import { useEffect, useRef, useState } from "react";
import { Group, Panel, Separator } from "react-resizable-panels";
import "./editer-layout.css";
import CodePreview from "./code-preview";
import bundledCode, { type BuildError } from "../code-bundler";
import CodeEditor from "./code-editor";
import type { Editor } from "../state";
import { useAction } from "../hooks/use-action";
import ActionBar from "./action-bar/action-bar";
import { checkSyntax } from "../code-bundler";
type BundleResult = { code: string; err: string; errors: BuildError[] };
interface EditorLayoutProps {
  editor: Editor;
}

export const EditorLayout: React.FC<EditorLayoutProps> = ({ editor }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [bundledC, setCode] = useState<BundleResult>({
    code: "",
    err: "",
    errors: [],
  });
  const [errors, setErrors] = useState<BuildError[]>([]);
  const { updateEditor } = useAction();
  // const onClick = async () => {
  //   try {
  //     const { code, err, errors } = await bundledCode(editor.content);
  //     setCode({ code: code, err: err, errors });
  //   } catch (err) {
  //     setCode({ code: "", err: String(err), errors: [] });
  //   }
  // };

  // useEffect(() => {
  //   onClick();
  // }, []);
  useEffect(() => {
    let cancelled = false;

    checkSyntax(editor.content).then((errs) => {
      if (!cancelled) setErrors(errs);
    });

    return () => {
      cancelled = true;
    };
  }, [editor.content]);
  const startDrag = () => {
    setIsDragging(true);
    window.addEventListener("pointerup", () => setIsDragging(false), {
      once: true,
    });
  };
  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const { code, err, errors } = await bundledCode(editor.content);
        setCode({ code, err, errors });
      } catch (err) {
        setCode({ code: "", err: String(err), errors: [] });
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [editor.content]);
  const verticalHandle = {
    width: 1,
    background: isDragging ? "#3b82f6" : "#e9e0e0",
  };

  return (
    <div style={{ height: "100vh", background: "#1e1e1e" }}>
      <Group orientation="horizontal" style={{ height: "100%" }}>
        <Panel defaultSize="50%" minSize="20%">
          <div className="relative h-full">
            <ActionBar id={editor.id} />
            <CodeEditor
              intialValue={editor.content}
              onChange={(vale) => updateEditor(editor.id, vale)}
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
