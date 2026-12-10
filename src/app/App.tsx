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
    const idleApi = window as Window & {
      requestIdleCallback?: (
        callback: () => void,
        options?: { timeout: number },
      ) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof idleApi.requestIdleCallback === "function") {
      const idleId = idleApi.requestIdleCallback(() => setMountToasts(true), {
        timeout: 1200,
      });
      return () => idleApi.cancelIdleCallback?.(idleId);
    }

    const timerId = window.setTimeout(() => setMountToasts(true), 400);
    return () => window.clearTimeout(timerId);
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
