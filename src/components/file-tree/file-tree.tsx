import { useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  FilePlus,
  Folder,
  FolderOpen,
  FolderPlus,
  Trash2,
} from "lucide-react";
import { useAction } from "../../hooks/use-action";
import { useCanEdit } from "../../hooks/use-can-edit";
import { useTypedSelector } from "../../hooks/use-typed-selector";
import { baseName, parentOf, toPaths } from "../../utils/folders";
import FileIcon from "../file-icon";
import { ConfirmDialog, NameDialog } from "./dialogs";

const rowClass =
  "group flex cursor-pointer items-center justify-between py-1 pr-3";

const byName = (a: string, b: string) =>
  a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });

const HeaderButton: React.FC<{
  hint: string;
  onClick: () => void;
  children: React.ReactNode;
}> = ({ hint, onClick, children }) => (
  <button
    aria-label={hint}
    onClick={onClick}
    className="group/btn relative rounded p-1 hover:bg-white/10"
  >
    {children}
    <span className="pointer-events-none absolute right-0 top-full z-10 mt-1 hidden whitespace-nowrap rounded border border-white/10 bg-[#252526] px-2 py-1 text-xs shadow-lg group-hover/btn:block">
      {hint}
    </span>
  </button>
);

const RowButton: React.FC<{
  hint: string;
  onClick: () => void;
  children: React.ReactNode;
}> = ({ hint, onClick, children }) => (
  <button
    title={hint}
    aria-label={hint}
    onClick={(e) => {
      e.stopPropagation();
      onClick();
    }}
    className="rounded p-0.5 hover:bg-white/10"
  >
    {children}
  </button>
);

type Creating = { type: "file" | "folder"; parent: string };

const FileTree: React.FC = () => {
  const { files, folders, activePath } = useTypedSelector(
    (state) => state.files,
  );
  const { openFile, createFile, createFolder, deleteFile, deleteFolder } =
    useAction();
  const canEdit = useCanEdit();
  const [closed, setClosed] = useState<string[]>([]);
  const [selected, setSelected] = useState("");
  const [creating, setCreating] = useState<Creating | null>(null);
  const [deleting, setDeleting] = useState<{
    path: string;
    isFolder: boolean;
  } | null>(null);

  useEffect(() => {
    if (!activePath) return;
    setSelected(activePath);
    const parents = toPaths(activePath.split("/")).slice(0, -1);
    setClosed((list) => list.filter((p) => !parents.includes(p)));
  }, [activePath]);

  const allFiles = Object.keys(files);
  const allFolders = [
    ...new Set([
      ...(folders ?? []),
      ...allFiles.flatMap((p) => toPaths(p.split("/")).slice(0, -1)),
    ]),
  ];

  const selectedFolder = allFolders.includes(selected)
    ? selected
    : selected in files
      ? parentOf(selected)
      : "";

  const fullPath = (name: string) =>
    creating?.parent ? `${creating.parent}/${name}` : name;

  const validate = (name: string) => {
    if (!name) return "اكتبي اسم";
    const parts = name.split("/");
    if (
      parts.some(
        (p) => !p.trim() || p === "." || p === ".." || /[\\:*?"<>|]/.test(p),
      )
    )
      return "الاسم فيه حاجة مش مسموحة";
    const path = fullPath(name);
    if (path in files || allFolders.includes(path))
      return "الاسم ده موجود قبل كده";
    if (toPaths(path.split("/")).some((p) => p in files))
      return "مينفعش تعملي حاجة جوه فايل";
    return null;
  };

  const create = (name: string) => {
    const path = fullPath(name);
    const parents = toPaths(path.split("/"));
    setClosed((list) => list.filter((p) => !parents.includes(p)));
    setSelected(path);
    if (creating?.type === "file") createFile(path);
    else createFolder(path);
  };

  const toggle = (path: string) =>
    setClosed((list) =>
      list.includes(path) ? list.filter((p) => p !== path) : [...list, path],
    );

  const highlight = (path: string) =>
    path === selected ? "bg-cream-500" : "hover:bg-cream-500/30";

  const renderFolder = (folder: string, depth: number) => {
    const isOpen = !closed.includes(folder);
    const Chevron = isOpen ? ChevronDown : ChevronRight;
    const FolderIcon = isOpen ? FolderOpen : Folder;
    return (
      <div key={folder}>
        <div
          onClick={(e) => {
            e.stopPropagation();
            setSelected(folder);
            toggle(folder);
          }}
          className={`${rowClass} ${highlight(folder)}`}
          style={{ paddingLeft: 8 + depth * 12 }}
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <Chevron size={14} />
            <FolderIcon size={16} />
            <span className="truncate">{baseName(folder)}</span>
          </span>
          {canEdit && (
            <span className="flex gap-0.5 opacity-0 group-hover:opacity-100">
              <RowButton
                hint="New File..."
                onClick={() => setCreating({ type: "file", parent: folder })}
              >
                <FilePlus size={14} />
              </RowButton>
              <RowButton
                hint="New Folder..."
                onClick={() => setCreating({ type: "folder", parent: folder })}
              >
                <FolderPlus size={14} />
              </RowButton>
              <RowButton
                hint="Delete"
                onClick={() => setDeleting({ path: folder, isFolder: true })}
              >
                <Trash2 size={14} />
              </RowButton>
            </span>
          )}
        </div>
        {isOpen && renderLevel(folder, depth + 1)}
      </div>
    );
  };

  const renderFile = (path: string, depth: number) => (
    <div
      key={path}
      onClick={(e) => {
        e.stopPropagation();
        setSelected(path);
        openFile(path);
      }}
      className={`${rowClass} ${highlight(path)}`}
      style={{ paddingLeft: 8 + depth * 12 }}
    >
      <span className="flex min-w-0 items-center gap-1.5">
        <span className="w-3.5" />
        <FileIcon path={path} />
        <span className="truncate">{baseName(path)}</span>
      </span>
      {canEdit && path !== "index.tsx" && path !== "index.html" && (
        <span className="opacity-0 group-hover:opacity-100">
          <RowButton
            hint="Delete"
            onClick={() => setDeleting({ path, isFolder: false })}
          >
            <Trash2 size={14} />
          </RowButton>
        </span>
      )}
    </div>
  );

  const renderLevel = (parent: string, depth: number): React.ReactNode =>
    [
      ...allFolders.map((path) => ({ path, isFolder: true })),
      ...allFiles.map((path) => ({ path, isFolder: false })),
    ]
      .filter((item) => parentOf(item.path) === parent)
      .sort((a, b) => byName(baseName(a.path), baseName(b.path)))
      .map((item) =>
        item.isFolder
          ? renderFolder(item.path, depth)
          : renderFile(item.path, depth),
      );

  return (
    <div className="flex h-full flex-col bg-ink-950 text-sm text-cream">
      <div className="flex items-center justify-between px-3 py-1.5">
        <span className="text-xs font-semibold uppercase">Explorer</span>
        {canEdit && (
          <div className="flex gap-1">
            <HeaderButton
              hint="New File..."
              onClick={() =>
                setCreating({ type: "file", parent: selectedFolder })
              }
            >
              <FilePlus size={16} />
            </HeaderButton>
            <HeaderButton
              hint="New Folder..."
              onClick={() =>
                setCreating({ type: "folder", parent: selectedFolder })
              }
            >
              <FolderPlus size={16} />
            </HeaderButton>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto" onClick={() => setSelected("")}>
        {renderLevel("", 0)}
      </div>

      {canEdit && creating && (
        <NameDialog
          title={`New ${creating.type} in ${creating.parent || "root"}`}
          placeholder={creating.type === "file" ? "Button.tsx" : "components"}
          validate={validate}
          onSubmit={create}
          onClose={() => setCreating(null)}
        />
      )}
      {canEdit && deleting && (
        <ConfirmDialog
          message={`Delete ${deleting.path}?`}
          onConfirm={() =>
            deleting.isFolder
              ? deleteFolder(deleting.path)
              : deleteFile(deleting.path)
          }
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  );
};

export default FileTree;
