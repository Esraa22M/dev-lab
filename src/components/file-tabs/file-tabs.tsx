import { useAction } from "../../hooks/use-action";
import { useCanEdit } from "../../hooks/use-can-edit";
import { useTypedSelector } from "../../hooks/use-typed-selector";

const FileTabs: React.FC = () => {
  const { openTabs, activePath } = useTypedSelector((state) => state.files);
  const { openFile, closeFile } = useAction();
  const canEdit = useCanEdit();

  return (
    <div className="flex items-center bg-ink-950 text-sm">
      <div className="flex min-w-0 flex-1 overflow-x-auto">
        {openTabs.map((path) => (
          <div
            key={path}
            onClick={() => openFile(path)}
            className={`flex cursor-pointer items-center gap-2 px-3 py-1 ${
              path === activePath ? "bg-choc-500 text-cream" : "text-cream/60"
            }`}
          >
            <span>{path}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                closeFile(path);
              }}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      {!canEdit && (
        <span className="px-3 text-xs text-amber-300">View only</span>
      )}
    </div>
  );
};

export default FileTabs;
