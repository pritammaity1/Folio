import { useEffect, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "../../../components/ui/Icon/Icon";
import Skeleton from "../../../components/ui/Skeleton";
import ThemeToggle from "../../../components/ui/ThemeToggle";
import { cn } from "../../../lib/cn";

interface AuthLayoutProps {
  image: string;
  imageAlt: string;
  quotePrefix: string;
  quoteEmphasis: string;
  quoteAuthor: string;
  quoteRole: string;
  pillars: [string, string, string];
  topbarEyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}

export function AuthLayout({
  image,
  imageAlt,
  quotePrefix,
  quoteEmphasis,
  quoteAuthor,
  quoteRole,
  pillars,
  topbarEyebrow,
  title,
  description,
  children,
}: AuthLayoutProps) {
  const navigate = useNavigate();
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    setImageLoaded(Boolean(imgRef.current?.complete));
  }, [image]);

  return (
    <div className="min-h-dvh w-full bg-[var(--color-background)] text-[var(--color-on-surface)]">
      <main className="grid min-h-dvh w-full lg:h-dvh lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:overflow-hidden">
        {/* Left Editorial Cover Panel */}
        <aside className="relative flex min-h-[340px] flex-col justify-between gap-8 overflow-hidden bg-[var(--color-surface-container-low)] p-6 sm:p-9 lg:h-dvh lg:min-h-0">
          {!imageLoaded && (
            <Skeleton className="absolute inset-0 h-full w-full rounded-none" />
          )}
          <img
            ref={imgRef}
            src={image}
            alt={imageAlt}
            fetchPriority="high"
            decoding="async"
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageLoaded(true)}
            className={cn(
              "absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-300",
              imageLoaded ? "opacity-100" : "opacity-0",
            )}
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(14,12,10,0.48)_0%,rgba(14,12,10,0.22)_55%,rgba(14,12,10,0.12)_100%),linear-gradient(180deg,rgba(14,12,10,0.28)_0%,rgba(14,12,10,0.08)_40%,rgba(14,12,10,0.68)_100%)]"
          />

          <div className="relative z-10">
            <button
              type="button"
              aria-label="Go to Folio home"
              onClick={() => navigate("/")}
              className="group inline-flex items-center gap-3"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-primary)] text-[var(--color-on-primary)] shadow-[var(--shadow-sm)] transition-transform duration-[var(--motion-fast)] group-hover:-translate-y-px">
                <span className="font-display text-[21px] font-semibold leading-none">
                  F
                </span>
              </span>
              <span className="font-display text-[25px] font-semibold tracking-[-0.02em] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.25)]">
                Folio
              </span>
            </button>
          </div>

          <div className="relative z-10 space-y-5">
            <div className="max-w-[440px]">
              <p className="mb-3 font-body text-[10px] font-bold uppercase tracking-[0.16em] text-white/85">
                The Folio Journal
              </p>

              <blockquote className="font-display text-[clamp(24px,2.6vw,40px)] font-medium leading-[1.1] tracking-[-0.03em] text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.28)]">
                {quotePrefix}{" "}
                <em className="italic text-[#e8a87c]">{quoteEmphasis}</em>
              </blockquote>

              <div className="mt-5 flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-2 h-px w-7 shrink-0 bg-[#e8a87c]"
                />
                <div>
                  <p className="font-body text-[12px] font-bold text-white">
                    {quoteAuthor}
                  </p>
                  <p className="mt-0.5 font-body text-[10px] text-white/75">
                    {quoteRole}
                  </p>
                </div>
              </div>
            </div>

            <div className="hidden flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] text-white/75 sm:flex">
              <span>{pillars[0]}</span>
              <span aria-hidden="true">·</span>
              <span>{pillars[1]}</span>
              <span aria-hidden="true">·</span>
              <span>{pillars[2]}</span>
            </div>
          </div>
        </aside>

        {/* Right Form Panel */}
        <section className="flex min-w-0 flex-col bg-[var(--color-surface)] px-4 py-5 sm:px-10 sm:py-7 lg:h-dvh lg:overflow-y-auto lg:px-14">
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <span className="whitespace-nowrap font-body text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]">
              {topbarEyebrow}
            </span>

            <div className="flex items-center gap-3">
              <ThemeToggle variant="compact" />
              <button
                type="button"
                onClick={() => navigate("/")}
                className="inline-flex min-h-[36px] items-center gap-1.5 py-1 font-body text-[12px] font-medium text-[var(--color-on-surface-variant)] transition-colors hover:text-[var(--color-primary)]"
              >
                <Icon name="arrow-left" size={14} />
                <span>Back to site</span>
              </button>
            </div>
          </div>

          <div className="mx-auto my-auto w-full max-w-[460px] py-4 sm:py-6">
            <header className="mb-5">
              <h1 className="font-display text-[30px] font-medium leading-[1.06] tracking-[-0.035em] text-[var(--color-on-surface)] sm:text-[42px] sm:leading-[1.04]">
                {title}
              </h1>
              <p className="mt-2 font-body text-[13px] leading-relaxed text-[var(--color-on-surface-variant)]">
                {description}
              </p>
            </header>

            {children}
          </div>

          <div className="flex shrink-0 flex-col items-start justify-between gap-3 border-t border-[var(--color-outline-variant)] pt-3 font-body text-[10px] text-[var(--color-on-surface-variant)] sm:flex-row sm:items-center">
            <div className="inline-flex items-center gap-1.5">
              <Icon name="lock" size={12} />
              <span>Your connection is encrypted</span>
            </div>

            <div className="flex items-center gap-4">
              <span>Editorial Privacy</span>
              <span>·</span>
              <span>Folio Studio</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default AuthLayout;
