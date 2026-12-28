import { useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { auth } from "../firebase";
import { useTypedSelector } from "../hooks/use-typed-selector";
import { downloadProject } from "../utils/download-project";
import ShareDialog from "./share-dialog";

const field =
  "w-full rounded-lg border border-white/10 bg-[#0b0e1f] px-3 py-2 text-white";
const item = "block w-full px-4 py-2 text-left text-sm hover:bg-white/10";

const ProjectMenu = ({ id }: { id: string }) => {
  const project = useTypedSelector((state) => state.projects.byId[id]);
  const dispatch = useDispatch();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [name, setName] = useState("");
  const [status, setStatus] = useState("active");

  if (!project) return null;

  const user = auth.currentUser;
  const isOwner = !project.ownerId || project.ownerId === user?.uid;
  const canEdit =
    isOwner || project.roles?.[user?.email?.toLowerCase() ?? ""] === "edit";

  const openSettings = () => {
    setName(project.name);
    setStatus(project.status ?? "active");
    setOpen(false);
    dialog.current?.showModal();
  };

  const download = () => {
    setOpen(false);
    downloadProject(project.name, project.files, project.folders).catch(
      console.error,
    );
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    dispatch({
      type: "projects/update",
      id,
      changes: { name: name.trim(), status },
    });
    dialog.current?.close();
  };

  return (
    <div className="relative">
      <button
        aria-label="Project options"
        onClick={() => setOpen(!open)}
        className="rounded-md px-3 py-1 text-xl text-slate-400 hover:bg-white/10"
      >
        ⋮
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 w-40 rounded-lg border border-white/10 bg-[#1a2040] py-1 shadow-xl">
            {canEdit && (
              <button className={item} onClick={openSettings}>
                Settings
              </button>
            )}
            {user && isOwner && (
              <button
                className={item}
                onClick={() => {
                  setOpen(false);
                  setSharing(true);
                }}
              >
                Share
              </button>
            )}
            <button className={item} onClick={download}>
              Download zip
            </button>
            {isOwner && (
              <button
                className={`${item} text-red-400`}
                onClick={() => {
                  setOpen(false);
                  if (confirm(`Delete ${project.name}?`))
                    dispatch({ type: "projects/remove", id });
                }}
              >
                Delete
              </button>
            )}
          </div>
        </>
      )}

      {sharing && (
        <ShareDialog project={project} onClose={() => setSharing(false)} />
      )}

      <dialog
        ref={dialog}
        className="m-auto w-full max-w-md rounded-2xl border border-white/10 bg-[#121730] p-6 text-slate-200 backdrop:bg-black/70"
      >
        <form onSubmit={save} className="space-y-4">
          <h2 className="text-xl font-bold text-white">Project settings</h2>
          <label className="block text-sm">
            Name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={field}
            />
          </label>
          <label className="block text-sm">
            Status
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={field}
            >
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>
          </label>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => dialog.current?.close()}>
              Cancel
            </button>
            <button className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white">
              Save
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
};

export default ProjectMenu;
