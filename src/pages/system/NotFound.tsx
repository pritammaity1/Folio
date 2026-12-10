import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PublicHeader from "../../components/layout/PublicHeader/PublicHeader";
import DeferredCommandPalette from "../../components/ui/DeferredCommandPalette";
import Button from "../../components/ui/Button";
import { Icon } from "../../components/ui/Icon/Icon";

export default function NotFound() {
  const navigate = useNavigate();
  const [commandOpen, setCommandOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-[var(--color-background)] text-[var(--color-on-surface)]">
      <PublicHeader onOpenCommand={() => setCommandOpen(true)} />
      <main className="mx-auto flex min-h-[calc(100dvh-71px)] max-w-[var(--canvas-width)] items-center justify-center px-5 py-10 sm:py-16">
        <div className="max-w-md text-center">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-primary)]">
            Error 404
          </p>
          <h1 className="mt-3 font-display text-[34px] leading-[1.04] tracking-[-0.03em] text-[var(--color-on-surface)] min-[375px]:text-[44px] sm:text-[54px]">
            Page not found.
          </h1>
          <p className="mt-4 font-body text-[14px] leading-6 text-[var(--color-on-surface-variant)]">
            The essay, page, or draft you were looking for may have been moved or unpublished.
          </p>
          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Button
              variant="primary"
              onClick={() => navigate("/")}
              className="w-full sm:w-auto"
            >
              <Icon name="arrow-left" size={15} />
              Back to Home
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate("/blog")}
              className="w-full sm:w-auto"
            >
              Explore Journal
            </Button>
          </div>
        </div>
      </main>
      <DeferredCommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
      />
    </div>
  );
}
