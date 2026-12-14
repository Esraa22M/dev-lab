import type { Editor } from "../../state";
import TextEditor from "../text-editor/text-editor";
import { EditorLayout } from "../editer-layout";
import type { JSX } from "react/jsx-runtime";
interface EditorListItemProps {
  editorInstance: Editor;
}

const EditorListItem: React.FC<EditorListItemProps> = ({ editorInstance }) => {
  let child: JSX.Element;
  child =
    editorInstance.type === "code" ? (
      <EditorLayout editor={editorInstance} />
    ) : (
      <TextEditor editor={editorInstance} />
    );
  return <div>{child}</div>;
};
export default EditorListItem;
