import { useAction } from "../../hooks/use-action";
import { useTypedSelector } from "../../hooks/use-typed-selector";
const FileTree: React.FC = () => {
  const { files, activePath } = useTypedSelector((state) => state.files);
  const { openFile, deleteFile } = useAction();

  return (
    <div className="h-full overflow-y-auto bg-ink-950 text-sm text-cream">
      {Object.keys(files)
        .sort()
        .map((path) => (
          <div
            key={path}
            onClick={() => openFile(path)}
            className={`group flex cursor-pointer items-center justify-between px-3 py-1 ${
              path === activePath ? "bg-choc-500" : "hover:bg-choc-500/30"
            }`}
          >
            <span>{path}</span>

            {path !== "index.tsx" && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm(`Delete ${path}?`)) deleteFile(path);
                }}
                className="opacity-0 group-hover:opacity-100"
              >
                🗑
              </button>
            )}
          </div>
        ))}
    </div>
  );
};

export default FileTree;
