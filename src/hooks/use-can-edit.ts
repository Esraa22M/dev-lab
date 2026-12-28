import { auth } from "../firebase";
import { useTypedSelector } from "./use-typed-selector";

export const useCanEdit = () => {
  const project = useTypedSelector(({ projects }) =>
    projects.activeId ? projects.byId[projects.activeId] : undefined,
  );
  const user = auth.currentUser;

  if (!project?.ownerId || project.ownerId === user?.uid) return true;
  return project.roles?.[user?.email?.toLowerCase() ?? ""] === "edit";
};
