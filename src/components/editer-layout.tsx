import { useEffect, useRef, useState } from "react";
import { Group, Panel, Separator } from "react-resizable-panels";
import "./editer-layout.css";
import CodePreview from "./code-preview";
import bundledCode, { type BuildError } from "../code-bundler";
import CodeEditor from "./code-editor";
import type { Editor } from "../state";
import { useAction } from "../hooks/use-action";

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
  const { updateEditor } = useAction();
  const onClick = async () => {
    try {
      const { code, err, errors } = await bundledCode(editor.content);
      setCode({ code: code, err: err, errors });
    } catch (err) {
      setCode({ code: "", err: String(err), errors: [] });
    }
  };

  useEffect(() => {
    onClick();
  }, []);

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
    <div style={{ height: "100vh", background: "#1e1e1e" }}>
      <Group orientation="horizontal" style={{ height: "100%" }}>
        <Panel defaultSize="50%" minSize="20%">
          <CodeEditor
            intialValue={editor.content}
            onChange={(vale) => updateEditor(editor.id, vale)}
            errors={bundledC.errors}
          />
        </Panel>
        <div>
          <button onClick={onClick}>Submit</button>
        </div>
        <Separator onPointerDown={startDrag} style={verticalHandle} />

        <CodePreview bundledCode={bundledC.code} error={bundledC.err} />
      </Group>
    </div>
  );
};
