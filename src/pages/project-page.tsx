import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { Link, Navigate, useParams } from "react-router";
import { EditorLayout } from "../components/editer-layout";
import ProjectMenu from "../components/project-menu";
import { useTypedSelector } from "../hooks/use-typed-selector";

const ProjectPage = () => {
  const { id = "" } = useParams();
  const dispatch = useDispatch();
  const { byId, activeId } = useTypedSelector((state) => state.projects);
  const exists = Boolean(byId[id]);

  useEffect(() => {
    if (exists) dispatch({ type: "projects/open", id });
  }, [id, exists, dispatch]);

  if (!exists) return <Navigate to="/" replace />;
  if (activeId !== id) return null;

  return (
    <div className="flex h-screen flex-col bg-[#0b0e1f] text-slate-200">
      <header className="flex items-center gap-4 border-b border-white/10 px-4 py-2">
        <Link
          to="/"
          className="rounded-lg border border-white/10 px-3 py-1 text-sm hover:bg-white/10"
        >
          ← My projects
        </Link>
        <h1 className="flex-1 truncate font-semibold">{byId[id].name}</h1>
        <ProjectMenu id={id} />
      </header>
      <div className="min-h-0 flex-1">
        <EditorLayout />
      </div>
    </div>
  );
};

export default ProjectPage;
