import { lazy, Suspense, useEffect, useState } from "react";
import { useRoutes } from "react-router-dom";

import { useTheme } from "../hooks/useTheme";
import { routes } from "./routes";

const ToastLayer = lazy(() => import("./ToastLayer"));

function App() {
  const router = useRoutes(routes);
  const { resolvedTheme } = useTheme();
  const [mountToasts, setMountToasts] = useState(false);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      setMountToasts(true);
    });
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  return (
    <>
      {router}

      {mountToasts && (
        <Suspense fallback={null}>
          <ToastLayer theme={resolvedTheme} />
        </Suspense>
      )}
    </>
  );
}

export default App;
