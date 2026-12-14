import { ActionType } from "../action-types";
import type {
  DeleteEditorAction,
  InsertEditorBeforeAction,
  MoveEditorAction,
  UpdateEditorAction,
  directions,
} from "../actions";
import type { EditorTypes } from "../editor";
export const updateEditor = (
  id: string,
  content: string,
): UpdateEditorAction => {
  return {
    type: ActionType.UPDATE_EDITOR,
    payload: {
      id,
      content,
    },
  };
};
export const deleteEditor = (id: string): DeleteEditorAction => {
  return {
    type: ActionType.DELETE_EDITOR,
    payload: id,
  };
};
export const moveEditor = (
  id: string,
  direction: directions,
): MoveEditorAction => {
  return {
    type: ActionType.MOVE_EDITOR,
    payload: {
      id,
      direction,
    },
  };
};
export const insertEditorBefore = (
  id: string,
  type: EditorTypes,
): InsertEditorBeforeAction => {
  return {
    type: ActionType.INSERT_EDITOR_BEFORE,
    payload: {
      id,
      type,
    },
  };
};
