import { useState } from "react";
import { Link, Outlet } from "react-router-dom";
import PublicHeader from "../PublicHeader/PublicHeader";
import CommandPalette from "../../ui/CommandPalette";

export function PublicLayout() {
  const [commandOpen, setCommandOpen] = useState(false);

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--color-background)] text-[var(--color-on-surface)]">
      <PublicHeader onOpenCommand={() => setCommandOpen(true)} />

      <div className="flex-1">
        <Outlet />
      </div>

      <footer className="border-t border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)]/60">
        <div className="mx-auto flex max-w-[var(--canvas-width)] flex-col items-start justify-between gap-4 px-5 py-8 sm:flex-row sm:items-center sm:px-8 lg:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] bg-[var(--color-primary)] font-display text-[12px] font-semibold text-[var(--color-on-primary)]">
              F
            </span>
            <p className="font-body text-[12px] text-[var(--color-on-surface-variant)]">
              Folio — Calm publishing for independent voices.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-body text-[12px] text-[var(--color-on-surface-variant)]">
            <Link
              to="/blog"
              className="inline-flex min-h-[40px] items-center py-1 hover:text-[var(--color-primary)] sm:min-h-0"
            >
              Journal
            </Link>
            <Link
              to="/posts/new"
              className="inline-flex min-h-[40px] items-center py-1 hover:text-[var(--color-primary)] sm:min-h-0"
            >
              Write
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex min-h-[40px] items-center py-1 hover:text-[var(--color-primary)] sm:min-h-0"
            >
              Studio
            </Link>
          </div>
        </div>
      </footer>

      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </div>
  );
}

export default PublicLayout;
