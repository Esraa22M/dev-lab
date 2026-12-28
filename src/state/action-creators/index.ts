import { ActionType } from "../action-types";
import type {
  CloseFileAction,
  CreateFileAction,
  CreateFolderAction,
  DeleteEditorAction,
  DeleteFileAction,
  DeleteFolderAction,
  InsertEditorBeforeAction,
  MoveEditorAction,
  OpenFileAction,
  UpdateEditorAction,
  UpdateFileAction,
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
export const updateFile = (path: string, content: string): UpdateFileAction => {
  return { type: ActionType.UPDATE_FILE, payload: { path, content } };
};

export const createFile = (path: string): CreateFileAction => {
  return { type: ActionType.CREATE_FILE, payload: { path } };
};

export const openFile = (path: string): OpenFileAction => {
  return { type: ActionType.OPEN_FILE, payload: { path } };
};
export const deleteFile = (path: string): DeleteFileAction => {
  return { type: ActionType.DELETE_FILE, payload: { path } };
};
export const closeFile = (path: string): CloseFileAction => {
  return { type: ActionType.CLOSE_FILE, payload: { path } };
};
export const createFolder = (path: string): CreateFolderAction => ({
  type: ActionType.CREATE_FOLDER,
  payload: { path },
});

export const deleteFolder = (path: string): DeleteFolderAction => ({
  type: ActionType.DELETE_FOLDER,
  payload: { path },
});
