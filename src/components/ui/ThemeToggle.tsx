import { motion } from "motion/react";
import { Icon } from "./Icon/Icon";
import { useTheme } from "../../hooks/useTheme";
import { cn } from "../../lib/cn";
import type { ThemeMode } from "../../app/providers/ThemeContext";

interface ThemeToggleProps {
  variant?: "compact" | "segmented";
  className?: string;
}

export function ThemeToggle({
  variant = "compact",
  className,
}: ThemeToggleProps) {
  const { mode, resolvedTheme, systemTheme, setMode, toggleTheme } = useTheme();

  if (variant === "compact") {
    const isDark = resolvedTheme === "dark";
    const label = isDark ? "Switch to light theme" : "Switch to dark theme";

    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={label}
        title={label}
        className={cn(
          "relative flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)]",
          "border border-[var(--color-outline-variant)] bg-[var(--color-surface)]",
          "text-[var(--color-on-surface-variant)] shadow-[var(--shadow-xs)]",
          "transition-[background-color,border-color,color,transform] duration-[var(--motion-fast)]",
          "hover:border-[var(--color-outline)] hover:bg-[var(--color-surface-container-low)] hover:text-[var(--color-on-surface)]",
          "active:translate-y-px",
          "focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2",
          className,
        )}
      >
        <Icon name={isDark ? "sun" : "moon"} size={16} strokeWidth={1.8} />
      </button>
    );
  }

  const options: Array<{
    value: ThemeMode;
    label: string;
    shortLabel?: string;
    icon: "monitor" | "sun" | "moon";
  }> = [
    {
      value: "system",
      label: `System (${systemTheme === "dark" ? "Dark" : "Light"})`,
      shortLabel: "System",
      icon: "monitor",
    },
    { value: "light", label: "Light", icon: "sun" },
    { value: "dark", label: "Dark", icon: "moon" },
  ];

  return (
    <div
      role="radiogroup"
      aria-label="Color theme"
      className={cn(
        "inline-flex max-w-full flex-wrap items-center gap-1 rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] p-1",
        className,
      )}
    >
      {options.map((option) => {
        const active = mode === option.value;

        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setMode(option.value)}
            className={cn(
              "relative inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-[var(--radius-sm)] px-2.5 font-body text-[11px] font-semibold transition-colors duration-[var(--motion-fast)] sm:px-3",
              active
                ? "text-[var(--color-on-surface)]"
                : "text-[var(--color-on-surface-variant)] hover:text-[var(--color-on-surface)]",
            )}
          >
            {active && (
              <motion.span
                layoutId="folio-theme-pill"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                className="absolute inset-0 rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)]"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap">
              <Icon name={option.icon} size={13} strokeWidth={1.9} />
              {option.shortLabel ? (
                <>
                  <span className="sm:hidden">{option.shortLabel}</span>
                  <span className="hidden sm:inline">{option.label}</span>
                </>
              ) : (
                <span>{option.label}</span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default ThemeToggle;
