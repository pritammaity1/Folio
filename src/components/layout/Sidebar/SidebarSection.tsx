import type { ReactNode } from "react";

interface SidebarSectionProps {
  label: string;
  children: ReactNode;
  collapsed?: boolean;
}

export function SidebarSection({
  label,
  children,
  collapsed = false,
}: SidebarSectionProps) {
  return (
    <section className="mb-4 last:mb-0">
      {!collapsed ? (
        <h2 className="px-3 pb-1.5 pt-2 font-body text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-on-surface-variant)]">
          {label}
        </h2>
      ) : (
        <div
          className="mx-auto my-2 h-px w-6 bg-[var(--color-outline-variant)]"
          aria-hidden="true"
        />
      )}

      <div className="space-y-1">{children}</div>
    </section>
  );
}

export default SidebarSection;
