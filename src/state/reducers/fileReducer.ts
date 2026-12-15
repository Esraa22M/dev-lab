import { produce } from "immer";
import { ActionType } from "../action-types";
import type { Action } from "../actions";
import { INITIAL_CODE } from "../../utils/random-ids";

interface FilesState {
  files: Record<string, string>;
  activePath: string | null;
}

const initialState: FilesState = {
  files: {
    "index.tsx": INITIAL_CODE,
  },
  activePath: "index.tsx",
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
        if (path in state.files) return;
        state.files[path] = "";
        state.activePath = path;
        return;
      }

      case ActionType.OPEN_FILE: {
        const { path } = action.payload;
        if (!(path in state.files)) return;
        state.activePath = path;
        return;
      }

      case ActionType.DELETE_FILE: {
        const { path } = action.payload;
        delete state.files[path];
        if (state.activePath === path) {
          state.activePath = Object.keys(state.files)[0] ?? null;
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
