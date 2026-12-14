import { ActionType } from "../action-types";
import type { EditorTypes } from "../editor";
export type directions = "up" | "down";
export interface MoveEditorAction {
  type: typeof ActionType.MOVE_EDITOR;
  payload: {
    id: string;
    direction: directions;
  };
}
export interface DeleteEditorAction {
  type: typeof ActionType.DELETE_EDITOR;
  //just the id of the editor you want to delete.
  payload: string;
}

export interface UpdateEditorAction {
  type: typeof ActionType.UPDATE_EDITOR;
  payload: {
    id: string;
    content: string;
  };
}
export interface InsertEditorBeforeAction {
  type: typeof ActionType.INSERT_EDITOR_BEFORE;
  payload: { id: string; type: EditorTypes };
}
export type Action =
  | MoveEditorAction
  | DeleteEditorAction
  | UpdateEditorAction
  | InsertEditorBeforeAction;
