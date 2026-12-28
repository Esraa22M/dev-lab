import { combineReducers } from "redux";
import EditorReducer from "./editorReducer";
import filesReducer from "./fileReducer";
import projectsReducer from "./projectsReducer";

const combined = combineReducers({
  editors: EditorReducer,
  files: filesReducer,
  projects: projectsReducer,
});

export type RootState = ReturnType<typeof combined>;

const reducers = (state: any, action: any): RootState => {
  const next = combined(state, action);
  const { activeId, byId } = next.projects;
  const project = activeId ? byId[activeId] : undefined;
  if (!project) return next;

  // 1. فتحتي مشروع تاني: هاتي ملفاته وفولدراته
  if (activeId !== state?.projects.activeId) {
    return {
      ...next,
      files: {
        files: project.files,
        folders: project.folders ?? [],
        activePath: "index.tsx",
        openTabs: ["index.tsx", "App.tsx"].filter((p) => p in project.files),
      },
    };
  }

  // 2. ملفات المشروع اتغيرت من برا (زي تغيير الاسم)
  const previous = state.projects.byId[project.id];
  if (previous && previous.files !== project.files) {
    return { ...next, files: { ...next.files, files: project.files } };
  }

  if (
    next.files.files !== state.files.files ||
    next.files.folders !== state.files.folders
  ) {
    return {
      ...next,
      projects: {
        ...next.projects,
        byId: {
          ...byId,
          [project.id]: {
            ...project,
            files: next.files.files,
            folders: next.files.folders ?? [],
            updatedAt: Date.now(),
          },
        },
      },
    };
  }

  return next;
};

export default reducers;
