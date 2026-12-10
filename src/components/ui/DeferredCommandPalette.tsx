import { lazy, Suspense, useEffect, useState } from "react";

const CommandPalette = lazy(() => import("./CommandPalette"));

interface DeferredCommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeferredCommandPalette({
  open,
  onOpenChange,
}: DeferredCommandPaletteProps) {
  const [hasLoaded, setHasLoaded] = useState(open);

  if (open && !hasLoaded) {
    setHasLoaded(true);
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setHasLoaded(true);
        onOpenChange(!open);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onOpenChange]);

  if (!hasLoaded) {
    return null;
  }

  return (
    <Suspense fallback={null}>
      <CommandPalette open={open} onOpenChange={onOpenChange} />
    </Suspense>
  );
}

export default DeferredCommandPalette;
