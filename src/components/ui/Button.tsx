import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "../../lib/cn";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger";

export type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--color-primary)] text-[var(--color-on-primary)] shadow-[var(--shadow-xs)] hover:bg-[var(--color-primary-container)] hover:shadow-[var(--shadow-sm)]",
  secondary:
    "bg-[var(--color-surface-container-low)] text-[var(--color-on-surface)] border border-[var(--color-outline-variant)] hover:bg-[var(--color-surface-container)] hover:border-[var(--color-outline)]",
  outline:
    "bg-[var(--color-surface)] text-[var(--color-on-surface)] border border-[var(--color-outline-variant)] shadow-[var(--shadow-xs)] hover:bg-[var(--color-surface-container-low)] hover:border-[var(--color-outline)]",
  ghost:
    "bg-transparent text-[var(--color-on-surface-variant)] hover:bg-[var(--color-surface-container-low)] hover:text-[var(--color-on-surface)]",
  danger:
    "bg-[var(--color-surface)] text-[var(--color-error)] border border-[color-mix(in_srgb,var(--color-error)_35%,transparent)] hover:bg-[var(--color-error)] hover:text-[var(--color-on-error)] hover:border-[var(--color-error)]",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-[11px] rounded-[var(--radius-sm)] gap-1.5",
  md: "h-10 px-4 text-[12px] rounded-[var(--radius-sm)] gap-2",
  lg: "h-11 px-5 text-[13px] rounded-[var(--radius-sm)] gap-2",
  icon: "h-9 w-9 p-0 rounded-[var(--radius-sm)]",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      type = "button",
      loading = false,
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={cn(
          "inline-flex shrink-0 items-center justify-center font-body font-semibold tracking-[0.01em]",
          "transition-[background-color,border-color,color,box-shadow,transform,opacity] duration-[var(--motion-fast)] ease-[var(--ease-standard)]",
          "active:translate-y-px disabled:pointer-events-none disabled:opacity-50",
          "focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2",
          variantClasses[variant],
          sizeClasses[size],
          className,
        )}
        {...props}
      >
        {loading && (
          <span
            className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
            aria-hidden="true"
          />
        )}
        {children}
      </button>
    );
  },
);

Button.displayName = "Button";

export default Button;
