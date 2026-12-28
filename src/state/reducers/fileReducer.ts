import { produce } from "immer";
import { ActionType } from "../action-types";
import type { Action } from "../actions";
import { TEMPLATE_FILES } from "../../utils/templates";
import { addFolders, toPaths } from "../../utils/folders";

interface FilesState {
  files: Record<string, string>;
  folders: string[];
  activePath: string | null;
  openTabs: string[];
}

const initialState: FilesState = {
  files: TEMPLATE_FILES,
  folders: [],
  activePath: "index.tsx",
  openTabs: ["index.tsx", "App.tsx"],
};

const filesReducer = produce(
  (state: FilesState = initialState, action: Action) => {
    switch (action.type) {
      case ActionType.UPDATE_FILE: {
        const { path, content } = action.payload;
        if (!(path in state.files)) return;
        state.files[path] = content;
        return;
      }

      case ActionType.CREATE_FILE: {
        const { path } = action.payload;
        if (path in state.files) {
          state.activePath = path;
          if (!state.openTabs.includes(path)) state.openTabs.push(path);
          return;
        }
        const parents = toPaths(path.split("/")).slice(0, -1);
        // مينفعش فايل يبقى جوه فايل، أو ياخد اسم فولدر
        if (parents.some((p) => p in state.files)) return;
        if (state.folders?.includes(path)) return;
        addFolders(state, parents);
        state.files[path] = "";
        state.activePath = path;
        state.openTabs.push(path);
        return;
      }

      case ActionType.OPEN_FILE: {
        const { path } = action.payload;
        if (!(path in state.files)) return;
        state.activePath = path;
        if (!state.openTabs.includes(path)) state.openTabs.push(path);
        return;
      }

      case ActionType.DELETE_FILE: {
        const { path } = action.payload;
        if (!(path in state.files)) return;
        delete state.files[path];

        state.openTabs = state.openTabs.filter((p) => p !== path);
        if (state.activePath === path) {
          state.activePath = state.openTabs[0] ?? null;
        }
        return;
      }

      case ActionType.CLOSE_FILE: {
        const { path } = action.payload;
        const index = state.openTabs.indexOf(path);
        if (index < 0) return;
        state.openTabs.splice(index, 1);
        if (state.activePath === path) {
          state.activePath =
            state.openTabs[index] ?? state.openTabs[index - 1] ?? null;
        }
        return;
      }

      case ActionType.CREATE_FOLDER: {
        const paths = toPaths(action.payload.path.split("/"));
        if (paths.some((p) => p in state.files)) return;
        addFolders(state, paths);
        return;
      }

      case ActionType.DELETE_FOLDER: {
        const { path } = action.payload;
        const prefix = path + "/"; // مسح "app" ميمسحش "app-utils"

        Object.keys(state.files)
          .filter((p) => p.startsWith(prefix))
          .forEach((p) => delete state.files[p]);

        state.folders = (state.folders ?? []).filter(
          (f) => f !== path && !f.startsWith(prefix),
        );
        state.openTabs = state.openTabs.filter((p) => !p.startsWith(prefix));

        if (state.activePath?.startsWith(prefix)) {
          state.activePath = state.openTabs[0] ?? null;
        }
        return;
      }

      default:
        return state;
    }
  },
  initialState,
);

export default filesReducer;
