import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../Sidebar/Sidebar";
import Header from "../Header/Header";
import MobileNavigation from "../MobileNavigation/MobileNavigation";
import DeferredCommandPalette from "../../ui/DeferredCommandPalette";

export function AppShell() {
  const [commandOpen, setCommandOpen] = useState(false);

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[var(--color-background)] text-[var(--color-on-surface)]">
      <Sidebar onOpenCommand={() => setCommandOpen(true)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header onOpenCommand={() => setCommandOpen(true)} />

        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto pb-[calc(var(--mobile-navigation-height)+1.5rem+env(safe-area-inset-bottom))] lg:pb-0">
          <div className="mx-auto w-full max-w-[var(--canvas-width)] px-[var(--content-padding-mobile)] py-[var(--content-padding-mobile)] sm:px-[var(--content-padding-tablet)] sm:py-[var(--content-padding-tablet)] lg:px-[var(--content-padding-desktop)] lg:py-[var(--content-padding-desktop)]">
            <Outlet />
          </div>
        </main>
      </div>

      <MobileNavigation />
      <DeferredCommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
      />
    </div>
  );
}

export default AppShell;
