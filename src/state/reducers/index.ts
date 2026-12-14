import EditorReducer from "./editorReducer";
import { combineReducers } from "redux";
const reducers = combineReducers({
  editors: EditorReducer,
});
export default reducers;
export type RootState = ReturnType<typeof reducers>;
