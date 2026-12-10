import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

interface ToastLayerProps {
  theme: "light" | "dark";
}

export function ToastLayer({ theme }: ToastLayerProps) {
  return (
    <ToastContainer
      position="top-right"
      autoClose={3000}
      newestOnTop
      closeOnClick
      pauseOnHover
      draggable
      theme={theme}
    />
  );
}

export default ToastLayer;
