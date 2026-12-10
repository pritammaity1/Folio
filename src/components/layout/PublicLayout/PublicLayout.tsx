import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import PublicHeader from "../PublicHeader/PublicHeader";
import PublicFooter from "../PublicFooter/PublicFooter";
import DeferredCommandPalette from "../../ui/DeferredCommandPalette";
import { cn } from "../../../lib/cn";

export function PublicLayout() {
  const [commandOpen, setCommandOpen] = useState(false);
  const { pathname } = useLocation();
  const isStoryReader = pathname.startsWith("/stories/");

  return (
    <div
      className={cn(
        "flex min-w-0 flex-col overflow-x-clip bg-[var(--color-background)] text-[var(--color-on-surface)]",
        isStoryReader ? "min-h-dvh lg:h-dvh lg:overflow-hidden" : "min-h-dvh",
      )}
    >
      <PublicHeader onOpenCommand={() => setCommandOpen(true)} />

      <div
        className={cn("min-w-0 flex-1", isStoryReader && "flex min-h-0 flex-col")}
      >
        <Outlet />
      </div>

      {!isStoryReader && <PublicFooter />}

      <DeferredCommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
      />
    </div>
  );
}

export default PublicLayout;
