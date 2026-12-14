import type { Action } from "../actions";
import { ActionType } from "../action-types";
import type { Editor } from "../editor";
import { INITIAL_CODE } from "../../utils/random-ids";
import { produce } from "immer";
import { findIndexById, randomId } from "../../utils/random-ids";
interface EditorsState {
  loading: boolean;
  error: string | null;
  order: string[];
  data: {
    [key: string]: Editor;
  };
}
const initialState: EditorsState = {
  loading: false,
  error: null,
  order: [],
  data: {},
};
const EditorReducer = produce(
  (state: EditorsState = initialState, action: Action) => {
    switch (action.type) {
      case ActionType.UPDATE_EDITOR: {
        const { id, content } = action.payload;
        state.data[id].content = content;
        return;
      }
      case ActionType.DELETE_EDITOR: {
        delete state.data[action.payload];
        state.order = state.order.filter((id) => id !== action.payload);

        return;
      }
      case ActionType.MOVE_EDITOR: {
        const { direction } = action.payload;
        const index = findIndexById(state.order, action.payload.id);
        if (index < 0) return;
        const targetIndex = direction === "up" ? index - 1 : index + 1;
        if (targetIndex < 0 || targetIndex > state?.order?.length - 1) return;
        state.order[index] = state.order[targetIndex];
        state.order[targetIndex] = action.payload.id;
        return;
      }
      case ActionType.INSERT_EDITOR_BEFORE: {
        const editor: Editor = {
          id: randomId(),
          content: action.payload.type === "code" ? INITIAL_CODE : "",
          type: action.payload.type,
        };
        state.data[editor?.id] = editor;
        const foundIndex = findIndexById(state.order, action.payload.id);
        if (foundIndex < 0) {
          state.order.push(editor.id);
        } else {
          state.order.splice(foundIndex, 0, editor.id);
        }

        return;
      }
      default: {
        return state;
      }
    }
  },
  initialState,
);
export default EditorReducer;
