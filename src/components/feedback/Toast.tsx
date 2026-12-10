import { useEffect, useRef } from "react";
import { Icon } from "../ui/Icon/Icon";

export type ToastVariant = "success" | "error" | "info";

interface ToastProps {
  open: boolean;
  message: string;
  variant?: ToastVariant;
  duration?: number;
  onClose: () => void;
}

function getVariantStyles(variant: ToastVariant) {
  if (variant === "error") {
    return {
      icon: "triangle-alert" as const,
      iconClass:
        "bg-[color-mix(in_srgb,var(--color-error)_12%,transparent)] text-[var(--color-error)]",
      accentClass:
        "border-[color-mix(in_srgb,var(--color-error)_30%,transparent)]",
    };
  }

  if (variant === "info") {
    return {
      icon: "activity" as const,
      iconClass:
        "bg-[color-mix(in_srgb,var(--color-primary)_12%,transparent)] text-[var(--color-primary)]",
      accentClass:
        "border-[color-mix(in_srgb,var(--color-primary)_25%,transparent)]",
    };
  }

  return {
    icon: "check-circle" as const,
    iconClass:
      "bg-[color-mix(in_srgb,var(--color-success)_12%,transparent)] text-[var(--color-success)]",
    accentClass:
      "border-[color-mix(in_srgb,var(--color-success)_28%,transparent)]",
  };
}

export function Toast({
  open,
  message,
  variant = "success",
  duration = 3500,
  onClose,
}: ToastProps) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const timer = window.setTimeout(() => {
      onCloseRef.current();
    }, duration);

    return () => {
      window.clearTimeout(timer);
    };
  }, [open, duration, message, variant]);

  if (!open) {
    return null;
  }

  const styles = getVariantStyles(variant);
  const isError = variant === "error";

  return (
    <div
      className={[
        "fixed bottom-[calc(var(--mobile-navigation-height)+1rem+env(safe-area-inset-bottom))] right-4 z-[var(--z-toast)] lg:bottom-5 lg:right-5",
        "w-[min(380px,calc(100vw-2rem))]",
        "overflow-hidden rounded-[var(--radius-md)] border",
        styles.accentClass,
        "bg-[var(--color-surface)] shadow-[var(--shadow-lg)]",
        "animate-[toast-in_180ms_ease-out]",
      ].join(" ")}
      role={isError ? "alert" : "status"}
      aria-live={isError ? "assertive" : "polite"}
    >
      <div className="flex items-center gap-3 px-4 py-3.5">
        <div
          className={[
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
            styles.iconClass,
          ].join(" ")}
        >
          <Icon name={styles.icon} size={16} strokeWidth={1.9} />
        </div>

        <p className="min-w-0 flex-1 break-words [overflow-wrap:anywhere] font-body text-[12px] font-semibold text-[var(--color-on-surface)]">
          {message}
        </p>

        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--color-on-surface-variant)] transition-colors hover:bg-[var(--color-surface-container-low)] hover:text-[var(--color-on-surface)]"
        >
          <Icon name="x" size={14} strokeWidth={1.9} />
        </button>
      </div>
    </div>
  );
}

export default Toast;
