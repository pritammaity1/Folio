import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  meta?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  meta,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "border-b border-[var(--color-outline-variant)] pb-7 sm:pb-8",
        className,
      )}
    >
      <div className="flex flex-col gap-5 sm:gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 max-w-2xl">
          {eyebrow && (
            <div className="flex items-center gap-2.5">
              <span
                className="h-px w-6 shrink-0 bg-[var(--color-primary)]"
                aria-hidden="true"
              />
              <p className="min-w-0 font-body text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
                {eyebrow}
              </p>
            </div>
          )}

          <h1 className="mt-3 break-words [overflow-wrap:anywhere] font-display text-[28px] leading-[1.06] tracking-[-0.035em] text-[var(--color-on-surface)] sm:text-[38px] lg:text-[46px] lg:leading-[1.04]">
            {title}
          </h1>

          {description && (
            <p className="mt-3 max-w-xl break-words font-body text-[14px] leading-6 text-[var(--color-on-surface-variant)] sm:text-[15px]">
              {description}
            </p>
          )}
        </div>

        {actions && (
          <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2.5 lg:justify-end">
            {actions}
          </div>
        )}
      </div>

      {meta && <div className="mt-6">{meta}</div>}
    </header>
  );
}

export default PageHeader;
