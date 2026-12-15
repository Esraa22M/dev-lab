import { createRoot } from "react-dom/client";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./index.css";
import { EditorLayout } from "./components/editer-layout";
import TextEditor from "./components/text-editor/text-editor";
import { Provider } from "react-redux";
import { store } from "./state";
import EditorList from "./components/editor-list/editor-list";
const App = () => {
  return (
    <Provider store={store}>
      <div>
        <EditorList />
      </div>
    </Provider>
  );
};

const root = createRoot(document.querySelector("#root")!);
root.render(<App />);
