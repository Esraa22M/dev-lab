import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { doc, updateDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import type { Project, Role } from "../state/types/project";

const field =
  "rounded-lg border border-white/10 bg-[#0b0e1f] px-3 py-2 text-sm text-white";

const ShareDialog = ({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) => {
  const dispatch = useDispatch();
  const dialog = useRef<HTMLDialogElement>(null);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("view");
  const [error, setError] = useState("");
  const roles = project.roles ?? {};

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  const save = async (next: Record<string, Role>) => {
    const changes = { roles: next, memberEmails: Object.keys(next) };
    try {
      await updateDoc(doc(db, "projects", project.id), changes);
      dispatch({ type: "projects/update", id: project.id, changes });
      setError("");
      return true;
    } catch (err) {
      console.error(err);
      setError("الحفظ فشل، شوفي الـ Console");
      return false;
    }
  };

  const invite = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = email.trim().toLowerCase();
    if (!value.includes("@")) return setError("اكتبي إيميل صحيح");
    if (value === auth.currentUser?.email?.toLowerCase())
      return setError("ده إيميلك إنتي");
    if (await save({ ...roles, [value]: role })) setEmail("");
  };

  const remove = (target: string) => {
    const next = { ...roles };
    delete next[target];
    save(next);
  };

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      className="m-auto w-full max-w-md rounded-2xl border border-white/10 bg-[#121730] p-6 text-slate-200 backdrop:bg-black/70"
    >
      <h2 className="mb-4 text-xl font-bold text-white">
        Share {project.name}
      </h2>

      <form onSubmit={invite} className="flex gap-2">
        <input
          type="text"
          inputMode="email"
          name="invite-member"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          value={email}
          placeholder="name@gmail.com"
          onChange={(e) => setEmail(e.target.value)}
          className={`${field} min-w-0 flex-1`}
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as Role)}
          className={field}
        >
          <option value="view">View</option>
          <option value="edit">Edit</option>
        </select>
        <button className="rounded-lg bg-violet-600 px-3 text-sm font-semibold text-white">
          Add
        </button>
      </form>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}

      <ul className="mt-4 space-y-2 text-sm">
        {Object.entries(roles).map(([member, memberRole]) => (
          <li key={member} className="flex items-center gap-2">
            <span className="min-w-0 flex-1 truncate">{member}</span>
            <select
              value={memberRole}
              onChange={(e) =>
                save({ ...roles, [member]: e.target.value as Role })
              }
              className={field}
            >
              <option value="view">View</option>
              <option value="edit">Edit</option>
            </select>
            <button onClick={() => remove(member)} className="text-red-400">
              Remove
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex justify-end">
        <button onClick={() => dialog.current?.close()}>Done</button>
      </div>
    </dialog>
  );
};

export default ShareDialog;
