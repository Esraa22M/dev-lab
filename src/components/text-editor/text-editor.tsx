import MDEditor from "@uiw/react-md-editor";
import "./text-editor.css";
import { useEffect, useState, useRef } from "react";
import type { Editor } from "../../state";
import { useAction } from "../../hooks/use-action";
interface TextEditorProps {
  editor: Editor;
}
const TextEditor: React.FC<TextEditorProps> = ({ editor }) => {
  const { updateEditor } = useAction();
  const [editing, setEditing] = useState<boolean>(false);
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const listener = (event: PointerEvent) => {
      if (
        ref.current &&
        event.target &&
        ref.current.contains(event.target as Node)
      ) {
        return;
      }
      setEditing(false);
    };
    document.addEventListener("click", listener, {
      capture: true,
    });
    return () =>
      document.removeEventListener("click", listener, { capture: true });
  }, []);
  if (editing)
    return (
      <div ref={ref} className="text-editor ">
        <MDEditor
          value={editor.content}
          onChange={(val) => updateEditor(editor.id, val || "")}
        />
      </div>
    );
  return (
    <div
      onClick={() => setEditing(true)}
      className="text-editor h-screen w-full"
    >
      <MDEditor.Markdown
        source={editor.content}
        style={{ whiteSpace: "pre-wrap" }}
      />
    </div>
  );
};
export default TextEditor;
