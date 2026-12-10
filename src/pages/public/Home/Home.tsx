import { useState } from "react";
import PublicHeader from "../../../components/layout/PublicHeader/PublicHeader";
import DeferredCommandPalette from "../../../components/ui/DeferredCommandPalette";
import HomeHero from "../../../features/home/components/HomeHero";

function Home() {
  const [commandOpen, setCommandOpen] = useState(false);

  return (
    <div className="min-h-dvh overflow-x-clip bg-[var(--color-background)] text-[var(--color-on-surface)]">
      <PublicHeader onOpenCommand={() => setCommandOpen(true)} />

      <main>
        <HomeHero />
      </main>

      <DeferredCommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
      />
    </div>
  );
}

export default Home;
