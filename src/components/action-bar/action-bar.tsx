import { useAction } from "../../hooks/use-action";
import ActionButton from "./action-button";
interface ActionBarProps {
  id: string;
}
const ActionBar: React.FC<ActionBarProps> = ({ id }) => {
  const { moveEditor, deleteEditor } = useAction();
  return (
    <div
      className="flex flex-row  absolute top-2 right-2 z-10 "
      onClick={(e) => e.stopPropagation()}
    >
      <ActionButton
        clickHandler={() => moveEditor(id, "up")}
        iconClassName="fa-solid fa-arrow-up-long"
      ></ActionButton>
      <ActionButton
        clickHandler={() => moveEditor(id, "down")}
        iconClassName="fa-solid fa-arrow-down-long"
      ></ActionButton>

      <ActionButton
        clickHandler={() => deleteEditor(id)}
        iconClassName="fa-solid fa-xmark"
      ></ActionButton>
    </div>
  );
};
export default ActionBar;
