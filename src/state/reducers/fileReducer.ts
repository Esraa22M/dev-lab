import { produce } from "immer";
import { ActionType } from "../action-types";
import type { Action } from "../actions";
import { INITIAL_CODE } from "../../utils/random-ids";
import { TEMPLATE_FILES } from "../../utils/templates";
interface FilesState {
  files: Record<string, string>;
  activePath: string | null;
  openTabs: string[];
}

const initialState: FilesState = {
  files: TEMPLATE_FILES,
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
      default:
        return state;
    }
  },
  initialState,
);

export default filesReducer;
