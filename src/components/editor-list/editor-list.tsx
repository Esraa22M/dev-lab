import { useTypedSelector } from "../../hooks/use-typed-selector";
import EditorListItem from "../editor-list-item/editor-list-item";
const EditorList: React.FC = () => {
  const { order, data } = useTypedSelector((state) => state.editors);
  const editors = order.map((id) => data[id]);
  const renderEditors = editors.map((editor) => (
    <EditorListItem editorInstance={editor} key={editor.id} />
  ));
  return <div>{renderEditors}</div>;
};
export default EditorList;
