import type { CSSProperties } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

interface ToastLayerProps {
  theme: "light" | "dark";
}

const toastThemeVars = {
  "--toastify-color-light": "var(--color-surface)",
  "--toastify-color-dark": "var(--color-surface)",
  "--toastify-text-color-light": "var(--color-on-surface)",
  "--toastify-text-color-dark": "var(--color-on-surface)",
  "--toastify-color-success": "var(--color-success)",
  "--toastify-color-error": "var(--color-error)",
  "--toastify-color-info": "var(--color-primary)",
  "--toastify-color-warning": "var(--color-warning)",
  "--toastify-font-family": "var(--font-body)",
  top: "calc(var(--header-height) + 0.75rem)",
} as CSSProperties;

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
      style={toastThemeVars}
      toastClassName="!rounded-[var(--radius-md)] !border !border-[var(--color-outline-variant)] !bg-[var(--color-surface)] !text-[var(--color-on-surface)] !shadow-[var(--shadow-lg)] !text-[13px]"
    />
  );
}

export default ToastLayer;
