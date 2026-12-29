import type { Project, ProjectsState } from "../types/project";

type ProjectsAction =
  | { type: "projects/load"; projects: Project[] }
  | { type: "projects/sync"; projects: Project[] }
  | { type: "projects/add"; project: Project }
  | { type: "projects/open"; id: string }
  | { type: "projects/remove"; id: string }
  | { type: "projects/update"; id: string; changes: Partial<Project> };

const initialState: ProjectsState = { byId: {}, activeId: null };

const toById = (projects: Project[]) =>
  Object.fromEntries(projects.map((p) => [p.id, p]));

const renamePackage = (files: Record<string, string>, name: string) => {
  const packageName =
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "my-project";

  try {
    const pkg = JSON.parse(files["package.json"] || "{}");
    if (pkg.name === packageName) return files;
    return {
      ...files,
      "package.json": JSON.stringify({ ...pkg, name: packageName }, null, 2),
    };
  } catch {
    return files;
  }
};

const projectsReducer = (
  state: ProjectsState = initialState,
  action: ProjectsAction,
): ProjectsState => {
  switch (action.type) {
    case "projects/load":
      return { byId: toById(action.projects), activeId: null };

    // تحديث من السيرفر: المشروع المفتوح يفضل مفتوح
    case "projects/sync": {
      const byId = toById(action.projects);
      const activeId =
        state.activeId && byId[state.activeId] ? state.activeId : null;
      return { byId, activeId };
    }

    case "projects/add":
      return {
        byId: { ...state.byId, [action.project.id]: action.project },
        activeId: action.project.id,
      };

    case "projects/open":
      return { ...state, activeId: action.id };

    case "projects/remove": {
      const { [action.id]: _removed, ...rest } = state.byId;
      return {
        byId: rest,
        activeId: state.activeId === action.id ? null : state.activeId,
      };
    }

    case "projects/update": {
      const project = state.byId[action.id];
      if (!project) return state;
      const { name } = action.changes;
      const files = name ? renamePackage(project.files, name) : project.files;
      return {
        ...state,
        byId: {
          ...state.byId,
          [action.id]: {
            ...project,
            ...action.changes,
            files,
            updatedAt: Date.now(),
          },
        },
      };
    }

    default:
      return state;
  }
};

export default projectsReducer;
