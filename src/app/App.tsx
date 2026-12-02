import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useRoutes } from "react-router-dom";

import { useTheme } from "../hooks/useTheme";
import { routes } from "./routes";

function App() {
  const router = useRoutes(routes);
  const { resolvedTheme } = useTheme();

  return (
    <>
      {router}

      <ToastContainer
        position="top-right"
        autoClose={3000}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        theme={resolvedTheme}
      />
    </>
  );
}

export default App;
