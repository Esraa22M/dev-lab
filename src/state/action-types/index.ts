export const ActionType = {
  MOVE_EDITOR: "move_editor",
  DELETE_EDITOR: "delete_editor",
  INSERT_EDITOR_BEFORE: "insert_editor_before",
  UPDATE_EDITOR: "update_editor",
} as const;
export type ActionType = (typeof ActionType)[keyof typeof ActionType];
