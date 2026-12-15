import EditorReducer from "./editorReducer";
import { combineReducers } from "redux";
import filesReducer from "./fileReducer";
const reducers = combineReducers({
  editors: EditorReducer,
  files: filesReducer,
});
export default reducers;
export type RootState = ReturnType<typeof reducers>;
