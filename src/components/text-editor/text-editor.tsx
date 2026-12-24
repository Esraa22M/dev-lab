import MDEditor from "@uiw/react-md-editor";
import "./text-editor.css";
import { useEffect, useState, useRef } from "react";
import type { Editor } from "../../state";
import { useAction } from "../../hooks/use-action";
import ActionBar from "../action-bar/action-bar";
import { useTypedSelector } from "../../hooks/use-typed-selector";
interface TextEditorProps {
  editor: Editor;
}
const TextEditor: React.FC = () => {
  const { files, activePath } = useTypedSelector((state) => state.files);
  const content = activePath ? (files[activePath] ?? "") : "";
  const { updateFile } = useAction();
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
      <div ref={ref} className="text-editor relative ">
        {/* <ActionBar id={editor.id} /> */}
        <MDEditor
          value={content}
          onChange={(val) => {
            if (activePath) updateFile(activePath, val || "");
          }}
        />
      </div>
    );
  return (
    <div
      onClick={() => setEditing(true)}
      className="text-editor h-screen w-full relative"
    >
      {/* <ActionBar id={editor.id} /> */}
      <MDEditor.Markdown
        source={content || "Click here to edit!!"}
        style={{ whiteSpace: "pre-wrap" }}
      />
    </div>
  );
};
export default TextEditor;
