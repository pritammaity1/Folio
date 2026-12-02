import { useState } from "react";
import PublicHeader from "../../../components/layout/PublicHeader/PublicHeader";
import CommandPalette from "../../../components/ui/CommandPalette";
import { useAuth } from "../../../features/auth/hooks/useAuth";
import HomeHero from "../../../features/home/components/HomeHero";
import HomeSkeleton from "../../../features/home/components/HomeSkeleton";

function Home() {
  const [commandOpen, setCommandOpen] = useState(false);
  const { loading: authLoading } = useAuth();

  if (authLoading) {
    return <HomeSkeleton />;
  }

  return (
    <div className="min-h-dvh overflow-x-clip bg-[var(--color-background)] text-[var(--color-on-surface)]">
      <PublicHeader onOpenCommand={() => setCommandOpen(true)} />

      <main>
        <HomeHero />
      </main>

      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </div>
  );
}

export default Home;
