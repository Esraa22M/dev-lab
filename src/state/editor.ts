export type EditorTypes = "code" | "text";
export interface Editor {
  id: string;
  type: EditorTypes;
  content: string;
}
