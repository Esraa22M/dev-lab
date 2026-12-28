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
export interface UpdateFileAction {
  type: typeof ActionType.UPDATE_FILE;
  payload: { path: string; content: string };
}

export interface CreateFileAction {
  type: typeof ActionType.CREATE_FILE;
  payload: { path: string };
}

export interface OpenFileAction {
  type: typeof ActionType.OPEN_FILE;
  payload: { path: string };
}

export interface DeleteFileAction {
  type: typeof ActionType.DELETE_FILE;
  payload: { path: string };
}
export interface CloseFileAction {
  type: typeof ActionType.CLOSE_FILE;
  payload: { path: string };
}
export interface CreateFolderAction {
  type: typeof ActionType.CREATE_FOLDER;
  payload: { path: string };
}

export interface DeleteFolderAction {
  type: typeof ActionType.DELETE_FOLDER;
  payload: { path: string };
}
export type Action =
  | MoveEditorAction
  | DeleteEditorAction
  | UpdateEditorAction
  | InsertEditorBeforeAction
  | UpdateFileAction
  | CreateFileAction
  | OpenFileAction
  | DeleteFileAction
  | CloseFileAction
  | CreateFolderAction
  | DeleteFolderAction;
