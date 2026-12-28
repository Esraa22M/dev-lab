import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./index.css";
import AuthButton from "./components/auth-button";
import NewProjectForm from "./components/new-project/new-project-form";
import ProjectPage from "./pages/project-page";
import { store } from "./state";
import { ready } from "./state/store";

const root = createRoot(document.querySelector("#root")!);

ready.then(() => {
  root.render(
    <Provider store={store}>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <>
                <AuthButton />
                <NewProjectForm />
              </>
            }
          />
          <Route path="/projects/:id" element={<ProjectPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </Provider>,
  );
});
