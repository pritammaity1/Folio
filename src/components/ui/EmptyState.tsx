import type { ReactNode } from "react";
import { Icon, type IconName } from "./Icon/Icon";
import { cn } from "../../lib/cn";

interface EmptyStateProps {
  icon?: IconName;
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon = "book-open",
  eyebrow,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[var(--radius-md)] border border-dashed border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-6 py-16 text-center",
        className,
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-surface-container-low)] text-[var(--color-primary)]">
        <Icon name={icon} size={21} strokeWidth={1.65} />
      </div>

      {eyebrow && (
        <p className="mt-4 font-body text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">
          {eyebrow}
        </p>
      )}

      <h3 className="mt-2 font-display text-[26px] leading-tight tracking-[-0.02em] text-[var(--color-on-surface)]">
        {title}
      </h3>

      <p className="mx-auto mt-2 max-w-md font-body text-[13px] leading-6 text-[var(--color-on-surface-variant)]">
        {description}
      </p>

      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export default EmptyState;
