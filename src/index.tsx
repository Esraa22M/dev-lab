import { createRoot } from "react-dom/client";
import "./index.css";
import EditorLayout from "./components/editer-layout";
const App = () => {
  return (
    <div>
      <EditorLayout />
    </div>
  );
};

const root = createRoot(document.querySelector("#root")!);
root.render(<App />);
