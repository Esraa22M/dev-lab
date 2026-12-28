import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router";
import { useTypedSelector } from "../../hooks/use-typed-selector";
import { TEMPLATE_FILES } from "../../utils/templates";
import { getNodeVersions, getReactVersions } from "../../utils/versions";
import ProjectMenu from "../project-menu";

const filters = ["all", "active", "completed"] as const;
const field =
  "w-full rounded-lg border border-white/10 bg-[#0b0e1f] px-3 py-2 text-white outline-none focus:border-violet-500";
const primary =
  "rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-40";

const timeAgo = (time: number) => {
  const format = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const minutes = Math.round((time - Date.now()) / 60000);
  if (minutes > -60) return format.format(minutes, "minute");
  if (minutes > -1440) return format.format(Math.round(minutes / 60), "hour");
  return format.format(Math.round(minutes / 1440), "day");
};

const NewProjectForm = () => {
  const [name, setName] = useState("");
  const [reacts, setReacts] = useState<string[]>([]);
  const [nodes, setNodes] = useState<string[]>([]);
  const [react, setReact] = useState("");
  const [node, setNode] = useState("");
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number]>("all");
  const dialog = useRef<HTMLDialogElement>(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const byId = useTypedSelector((state) => state.projects.byId);

  const projects = Object.values(byId).sort(
    (a, b) => b.updatedAt - a.updatedAt,
  );
  const visible = projects.filter(
    (p) =>
      p.name.toLowerCase().includes(search.trim().toLowerCase()) &&
      (filter === "all" || (p.status ?? "active") === filter),
  );

  useEffect(() => {
    Promise.all([getReactVersions(), getNodeVersions()])
      .then(([r, n]) => {
        setReacts(r);
        setNodes(n);
        setReact(r[0]);
        setNode(n[0]);
      })
      .catch(() => setFailed(true));
  }, []);

  const createProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !react || !node) return;

    const id = crypto.randomUUID();
    const packageJson = {
      name: name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-"),
      engines: { node: `>=${node}` },
      dependencies: { react: `^${react}`, "react-dom": `^${react}` },
    };

    dispatch({
      type: "projects/add",
      project: {
        id,
        name: name.trim(),
        react,
        node,
        vite: "latest",
        status: "active",
        createdAt: Date.now(),
        updatedAt: Date.now(),
        files: {
          ...TEMPLATE_FILES,
          "package.json": JSON.stringify(packageJson, null, 2),
        },
      },
    });
    navigate(`/projects/${id}`);
  };

  return (
    <div className="min-h-screen bg-[#0b0e1f] text-slate-200">
      <header className="border-b border-white/10 px-6 py-4 text-xl font-bold text-sky-400">
        Dev Lab
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white">My projects</h1>
            <p className="text-slate-400">
              Build and run React apps in your browser.
            </p>
          </div>
          <button
            className={primary}
            onClick={() => dialog.current?.showModal()}
          >
            + New project
          </button>
        </div>

        <div className="flex flex-wrap gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            aria-label="Search projects"
            className={`${field} min-w-60 flex-1`}
          />
          <div className="flex gap-1 rounded-lg border border-white/10 p-1">
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-md px-3 py-1 text-sm capitalize ${
                  filter === f ? "bg-violet-600 text-white" : "text-slate-400"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {visible.length === 0 && (
          <p className="py-16 text-center text-slate-500">
            {projects.length
              ? "No matching projects."
              : "Create your first project."}
          </p>
        )}

        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((project) => (
            <li
              key={project.id}
              className="rounded-2xl border border-white/10 bg-[#121730] p-5 hover:border-violet-500/60"
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="truncate text-lg font-semibold text-white">
                  {project.name}
                </h2>
                <ProjectMenu id={project.id} />
              </div>
              <span
                className={`inline-block rounded-full px-3 py-0.5 text-xs capitalize ${
                  project.status === "completed"
                    ? "bg-sky-500/15 text-sky-300"
                    : "bg-emerald-500/15 text-emerald-300"
                }`}
              >
                {project.status ?? "active"}
              </span>
              <p className="mt-4 text-sm text-slate-400">
                React {project.react}, Node {project.node}
              </p>
              <p className="text-sm text-slate-500">
                Updated {timeAgo(project.updatedAt)}
              </p>
              <div className="mt-4 border-t border-white/10 pt-4">
                <Link
                  to={`/projects/${project.id}`}
                  className={`inline-block ${primary}`}
                >
                  Open project
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </main>

      <dialog
        ref={dialog}
        className="m-auto w-full max-w-md rounded-2xl border border-white/10 bg-[#121730] p-6 text-slate-200 backdrop:bg-black/70"
      >
        <form onSubmit={createProject} className="space-y-4">
          <h2 className="text-xl font-bold text-white">New project</h2>
          <label className="block text-sm">
            Name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={field}
            />
          </label>
          <label className="block text-sm">
            React
            <select
              value={react}
              onChange={(e) => setReact(e.target.value)}
              className={field}
            >
              {reacts.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            Node LTS
            <select
              value={node}
              onChange={(e) => setNode(e.target.value)}
              className={field}
            >
              {nodes.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          {failed && (
            <p className="text-sm text-red-400">
              Could not load versions. Refresh and try again.
            </p>
          )}
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => dialog.current?.close()}>
              Cancel
            </button>
            <button
              className={primary}
              disabled={!name.trim() || !react || !node}
            >
              Create project
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
};

export default NewProjectForm;
