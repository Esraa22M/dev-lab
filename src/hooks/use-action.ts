import { ActionCreators } from "../state";
import { useDispatch } from "react-redux";
import { bindActionCreators } from "redux";
export const useAction = () => {
  const dispatch = useDispatch();
  return bindActionCreators(ActionCreators, dispatch);
};
