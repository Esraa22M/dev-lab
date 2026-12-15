import { useAction } from "../../hooks/use-action";
import { useTypedSelector } from "../../hooks/use-typed-selector";
const FileTabs: React.FC = () => {
  const { openTabs, activePath } = useTypedSelector((state) => state.files);
  const { openFile, closeFile, createFile } = useAction();
  return (
    <div className="flex overflow-x-auto bg-ink-950 text-sm">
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
          <button
            onClick={() => {
              const name = prompt("File name (e.g. Button.tsx)");
              if (name) createFile(name);
            }}
            className="px-3 py-1 text-cream/60 hover:text-cream"
          >
            +
          </button>
        </div>
      ))}
    </div>
  );
};

export default FileTabs;
