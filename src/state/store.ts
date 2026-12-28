import { createStore, applyMiddleware } from "redux";
import { thunk } from "redux-thunk";
import { ActionType } from "./action-types";
import reducers from "./reducers";
import { startSync } from "../services/projects-sync";

export const store = createStore(reducers, {}, applyMiddleware(thunk));

store.dispatch({
  type: ActionType.INSERT_EDITOR_BEFORE,
  payload: { id: null, type: "code" },
});
store.dispatch({
  type: ActionType.INSERT_EDITOR_BEFORE,
  payload: { id: null, type: "text" },
});

export const ready = startSync(store);
