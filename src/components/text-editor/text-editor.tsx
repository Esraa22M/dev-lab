import MDEditor from "@uiw/react-md-editor";
import "./text-editor.css";
import { useEffect, useRef, useState } from "react";
import { useAction } from "../../hooks/use-action";
import { useCanEdit } from "../../hooks/use-can-edit";
import { useTypedSelector } from "../../hooks/use-typed-selector";

const TextEditor: React.FC = () => {
  const { files, activePath } = useTypedSelector((state) => state.files);
  const content = activePath ? (files[activePath] ?? "") : "";
  const { updateFile } = useAction();
  const canEdit = useCanEdit();
  const [editing, setEditing] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const listener = (event: PointerEvent) => {
      if (ref.current?.contains(event.target as Node)) return;
      setEditing(false);
    };
    document.addEventListener("click", listener, { capture: true });
    return () =>
      document.removeEventListener("click", listener, { capture: true });
  }, []);

  if (editing && canEdit)
    return (
      <div ref={ref} className="text-editor relative">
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
      onClick={() => canEdit && setEditing(true)}
      className="text-editor h-screen w-full relative"
    >
      <MDEditor.Markdown
        source={content || (canEdit ? "Click here to edit!!" : "")}
        style={{ whiteSpace: "pre-wrap" }}
      />
    </div>
  );
};

export default TextEditor;
