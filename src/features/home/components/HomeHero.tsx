import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import heroWhite960 from "../../../assets/images/hero_image_white-960.webp";
import heroWhite1440 from "../../../assets/images/hero_image_white-1440.webp";
import heroWhite1920 from "../../../assets/images/hero_image_white-1920.webp";
import heroDark960 from "../../../assets/images/home_hero_image-960.webp";
import heroDark1440 from "../../../assets/images/home_hero_image-1440.webp";
import heroDark1920 from "../../../assets/images/home_hero_image-1920.webp";
import { Icon } from "../../../components/ui/Icon/Icon";
import Button from "../../../components/ui/Button";
import Skeleton from "../../../components/ui/Skeleton";
import { EditorialTextReveal } from "../../../components/motion/EditorialMotion";
import { useAuth } from "../../auth/hooks/useAuth";
import { usePageExitTransition } from "../../../hooks/usePageExitTransition";
import { useTheme } from "../../../hooks/useTheme";

const heroMedia = {
  dark: {
    src: heroDark1920,
    srcSet: `${heroDark960} 960w, ${heroDark1440} 1440w, ${heroDark1920} 1920w`,
    width: 1920,
    height: 1280,
  },
  light: {
    src: heroWhite1920,
    srcSet: `${heroWhite960} 960w, ${heroWhite1440} 1440w, ${heroWhite1920} 1920w`,
    width: 1920,
    height: 1255,
  },
} as const;

const principles = [
  {
    icon: "book-open" as const,
    label: "Independent",
    sublabel: "voices",
  },
  {
    icon: "leaf" as const,
    label: "Thoughtful",
    sublabel: "essays",
  },
  {
    icon: "users" as const,
    label: "Work that",
    sublabel: "lasts",
  },
];

function HomeHero() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { resolvedTheme } = useTheme();
  const { isExiting, navigateWithTransition } = usePageExitTransition();
  const activeHero = resolvedTheme === "dark" ? heroMedia.dark : heroMedia.light;
  const alternateHero =
    resolvedTheme === "dark" ? heroMedia.light : heroMedia.dark;
  const heroImgRef = useRef<HTMLImageElement | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const isHeroImageLoaded = loadedSrc === activeHero.src;

  useEffect(() => {
    const img = heroImgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoadedSrc(activeHero.src);
    }
  }, [activeHero.src]);

  useEffect(() => {
    if (!isHeroImageLoaded) return;
    const navConnection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    if (navConnection?.saveData) return;

    const prefetchAlternate = () => {
      const preloader = new Image();
      preloader.decoding = "async";
      preloader.srcset = alternateHero.srcSet;
      preloader.sizes = "100vw";
      preloader.src = alternateHero.src;
    };

    const idleApi = window as Window & {
      requestIdleCallback?: (
        callback: () => void,
        options?: { timeout: number },
      ) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof idleApi.requestIdleCallback === "function") {
      const idleId = idleApi.requestIdleCallback(prefetchAlternate, {
        timeout: 1500,
      });
      return () => idleApi.cancelIdleCallback?.(idleId);
    }

    const timerId = window.setTimeout(prefetchAlternate, 300);
    return () => window.clearTimeout(timerId);
  }, [isHeroImageLoaded, alternateHero]);

  function handleStartWriting() {
    navigateWithTransition({
      onNavigate: () => {
        navigate(user ? "/posts/new" : "/signup");
      },
    });
  }

  function handleExploreStories() {
    navigateWithTransition({
      onNavigate: () => {
        navigate("/blog");
      },
    });
  }

  return (
    <section
      className={[
        "relative flex min-h-dvh w-full flex-col overflow-hidden",
        "transition-[filter,transform,opacity] duration-[360ms] ease-[var(--ease-standard)]",
        isExiting ? "scale-[1.008] opacity-0" : "scale-100 opacity-100",
      ].join(" ")}
    >
      {/* Full-bleed atmospheric desk photograph + loading skeleton */}
      {!isHeroImageLoaded && (
        <Skeleton className="pointer-events-none absolute inset-0 h-full w-full rounded-none opacity-65" />
      )}
      <img
        ref={heroImgRef}
        src={activeHero.src}
        srcSet={activeHero.srcSet}
        sizes="100vw"
        width={activeHero.width}
        height={activeHero.height}
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        decoding="async"
        onLoad={() => setLoadedSrc(activeHero.src)}
        onError={() => setLoadedSrc(activeHero.src)}
        className={[
          "pointer-events-none absolute inset-0 h-full w-full object-cover object-center lg:object-[62%_center]",
          "transition-[transform,filter,opacity] duration-[500ms] ease-[var(--ease-standard)]",
          isHeroImageLoaded ? "opacity-100" : "opacity-0",
          isExiting
            ? "scale-[1.025] brightness-[1.04]"
            : "scale-100 brightness-100",
        ].join(" ")}
      />

      {/* Refined theme-aware directional fade (stronger contrast scrim on portrait mobile/tablet) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--color-background)_90%,transparent)_0%,color-mix(in_srgb,var(--color-background)_80%,transparent)_58%,color-mix(in_srgb,var(--color-background)_94%,transparent)_100%)] lg:bg-[linear-gradient(90deg,var(--color-background)_0%,color-mix(in_srgb,var(--color-background)_96%,transparent)_26%,color-mix(in_srgb,var(--color-background)_76%,transparent)_46%,color-mix(in_srgb,var(--color-background)_22%,transparent)_66%,transparent_84%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-[linear-gradient(180deg,transparent_0%,color-mix(in_srgb,var(--color-background)_78%,transparent)_100%)]"
      />

      {/* Main Content Container */}
      <div
        className={[
          "relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between",
          "px-4 pb-6 pt-24 sm:px-8 sm:pb-9 sm:pt-28 lg:px-12 [@media(max-height:720px)]:lg:pb-6 [@media(max-height:720px)]:lg:pt-24",
          "transition-[transform,opacity] duration-[360ms] ease-[var(--ease-standard)]",
          isExiting ? "-translate-x-4 opacity-0" : "translate-x-0 opacity-100",
        ].join(" ")}
      >
        <div className="my-auto w-full max-w-[680px]">
          <div className="flex items-center gap-3 animate-[card-enter_500ms_var(--ease-standard)_both]">
            <span
              className="h-px w-8 shrink-0 bg-[var(--color-primary)]"
              aria-hidden="true"
            />
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--color-primary)]">
              The Folio Journal
            </p>
          </div>

          <h1 className="mt-4 font-display text-[clamp(34px,9.5vw,46px)] leading-[1.04] tracking-[-0.035em] text-[var(--color-on-surface)] sm:mt-5 sm:text-[60px] sm:leading-[0.98] lg:text-[74px]">
            <EditorialTextReveal text="Stories worth reading." />
            <br />
            <EditorialTextReveal
              text="Ideas worth keeping."
              delay={0.2}
              italic
              className="text-[var(--color-primary)]"
            />
          </h1>

          <p className="mt-5 max-w-[540px] font-body text-[15px] leading-7 text-[var(--color-on-surface-variant)] sm:mt-6 sm:text-[17px]">
            A calm editorial space for thoughtful writing, independent
            publishing, and stories that deserve more than a passing glance.
          </p>

          <div className="mt-7 flex flex-col items-stretch gap-3 animate-[card-enter_650ms_var(--ease-standard)_both] min-[420px]:flex-row min-[420px]:flex-wrap min-[420px]:items-center sm:mt-9 sm:gap-5">
            <Button
              variant="primary"
              size="lg"
              onClick={handleExploreStories}
              disabled={isExiting}
              className="group justify-center px-6 shadow-[var(--shadow-md)]"
            >
              <span>Explore stories</span>
              <Icon
                name="arrow-right"
                size={15}
                className="transition-transform duration-[var(--motion-fast)] group-hover:translate-x-0.5"
              />
            </Button>

            {authLoading ? (
              <Skeleton className="h-11 w-full min-[420px]:w-40" />
            ) : (
              <button
                type="button"
                onClick={handleStartWriting}
                disabled={isExiting}
                className="group inline-flex h-11 items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[color-mix(in_srgb,var(--color-surface)_72%,transparent)] px-5 font-body text-[13px] font-semibold text-[var(--color-on-surface)] backdrop-blur-sm transition-[border-color,background-color,color] duration-[var(--motion-fast)] hover:border-[var(--color-primary)] hover:bg-[var(--color-surface)] disabled:cursor-not-allowed disabled:opacity-70"
              >
                <span className="editorial-underline-link">
                  {user ? "Open writing desk" : "Start writing"}
                </span>
                <span
                  aria-hidden="true"
                  className="text-[15px] transition-transform duration-[var(--motion-fast)] group-hover:translate-x-1"
                >
                  →
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Bottom Editorial Footer Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[color-mix(in_srgb,var(--color-outline-variant)_65%,transparent)] pt-4 animate-[card-enter_650ms_var(--ease-standard)_both] sm:mt-8 sm:pt-5">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 sm:gap-x-0">
            {principles.map((principle, index) => (
              <div key={principle.label} className="flex items-center py-0.5">
                <div className="flex items-center gap-2.5 sm:pr-6">
                  <Icon
                    name={principle.icon}
                    size={18}
                    strokeWidth={1.55}
                    className="shrink-0 text-[var(--color-primary)]"
                  />
                  <span className="font-display text-[13px] leading-[1.08] text-[var(--color-on-surface-variant)]">
                    <span className="block text-[var(--color-on-surface)]">
                      {principle.label}
                    </span>
                    <span className="block">{principle.sublabel}</span>
                  </span>
                </div>

                {index < principles.length - 1 && (
                  <span
                    className="mr-6 hidden h-6 w-px bg-[var(--color-outline-variant)] opacity-80 sm:block"
                    aria-hidden="true"
                  />
                )}
              </div>
            ))}
          </div>

          <div className="hidden items-center font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--color-on-surface-variant)] md:flex">
            <Link
              to="/blog"
              className="inline-flex min-h-[36px] items-center py-1 font-semibold text-[var(--color-on-surface)] transition-colors hover:text-[var(--color-primary)]"
            >
              Read the Journal →
            </Link>
          </div>
        </div>
      </div>

      <div
        className={[
          "pointer-events-none fixed inset-0 z-[var(--z-modal)] bg-[var(--color-background)] origin-left transition-transform duration-[360ms] ease-[var(--ease-standard)]",
          isExiting ? "scale-x-100" : "scale-x-0",
        ].join(" ")}
        aria-hidden="true"
      />
    </section>
  );
}

export default HomeHero;
