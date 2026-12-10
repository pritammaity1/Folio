import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PublicHeader from "../../components/layout/PublicHeader/PublicHeader";
import DeferredCommandPalette from "../../components/ui/DeferredCommandPalette";
import Button from "../../components/ui/Button";
import { Icon } from "../../components/ui/Icon/Icon";

export default function Unauthorized() {
  const navigate = useNavigate();
  const [commandOpen, setCommandOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-[var(--color-background)] text-[var(--color-on-surface)]">
      <PublicHeader onOpenCommand={() => setCommandOpen(true)} />
      <main className="mx-auto flex min-h-[calc(100dvh-71px)] max-w-[var(--canvas-width)] items-center justify-center px-5 py-10 sm:py-16">
        <div className="max-w-md text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-surface-container-low)] text-[var(--color-primary)]">
            <Icon name="lock" size={20} />
          </div>
          <p className="mt-5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-primary)]">
            Access Restricted
          </p>
          <h1 className="mt-3 font-display text-[32px] leading-[1.06] tracking-[-0.03em] text-[var(--color-on-surface)] min-[375px]:text-[40px] sm:text-[48px]">
            Sign in to continue.
          </h1>
          <p className="mt-3 font-body text-[14px] leading-6 text-[var(--color-on-surface-variant)]">
            This part of the Folio studio requires an authorized account.
          </p>
          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Button
              variant="primary"
              onClick={() => navigate("/login")}
              className="w-full sm:w-auto"
            >
              Sign in
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate("/blog")}
              className="w-full sm:w-auto"
            >
              Read Journal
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
