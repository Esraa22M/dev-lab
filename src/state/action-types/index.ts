export const ActionType = {
  MOVE_EDITOR: "move_editor",
  DELETE_EDITOR: "delete_editor",
  INSERT_EDITOR_BEFORE: "insert_editor_before",
  UPDATE_EDITOR: "update_editor",
  UPDATE_FILE: "update_file",
  CREATE_FILE: "create_file",
  OPEN_FILE: "open_file",
  DELETE_FILE: "delete_file",
  CLOSE_FILE: "close_file",
  CREATE_FOLDER: "create_folder",
  DELETE_FOLDER: "delete_folder",
} as const;
export type ActionType = (typeof ActionType)[keyof typeof ActionType];
