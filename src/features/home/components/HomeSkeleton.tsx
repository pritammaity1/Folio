import Skeleton, { SkeletonText } from "../../../components/ui/Skeleton";
import { cn } from "../../../lib/cn";

export interface HomeSkeletonProps {
  className?: string;
}

export function HomeSkeleton({ className }: HomeSkeletonProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading Folio landing page"
      className={cn(
        "min-h-dvh w-full overflow-x-clip bg-[var(--color-background)] text-[var(--color-on-surface)]",
        className,
      )}
    >
      <span className="sr-only">Loading Folio landing page...</span>

      {/* Top Public Header Skeleton */}
      <header className="fixed left-0 top-0 z-[var(--z-header)] w-full border-b border-[color-mix(in_srgb,var(--color-outline-variant)_45%,transparent)] bg-[color-mix(in_srgb,var(--color-background)_72%,transparent)] backdrop-blur-md">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="flex h-[70px] items-center justify-between gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr]">
            <div className="flex items-center gap-2.5 lg:justify-self-start">
              <Skeleton className="h-8 w-8" />
              <Skeleton className="h-6 w-16" />
            </div>

            <div className="hidden items-center gap-6 lg:flex lg:justify-self-center">
              <Skeleton shape="text" className="h-3.5 w-12" />
              <Skeleton shape="text" className="h-3.5 w-14" />
            </div>

            <div className="flex items-center gap-2 sm:gap-3 lg:justify-self-end">
              <Skeleton className="h-9 w-14" />
              <Skeleton className="h-9 w-9" />
              <Skeleton className="h-9 w-9 lg:hidden" />
              <span
                aria-hidden="true"
                className="mx-1 hidden h-5 w-px bg-[var(--color-outline-variant)] lg:block"
              />
              <Skeleton className="hidden h-9 w-20 lg:block" />
              <Skeleton className="hidden h-9 w-28 lg:block" />
            </div>
          </div>
        </div>
      </header>

      {/* Full-bleed Hero Skeleton */}
      <main>
        <section className="relative flex min-h-dvh w-full flex-col overflow-hidden">
          <Skeleton className="pointer-events-none absolute inset-0 h-full w-full rounded-none opacity-65" />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--color-background)_88%,transparent)_0%,color-mix(in_srgb,var(--color-background)_78%,transparent)_58%,color-mix(in_srgb,var(--color-background)_92%,transparent)_100%)] lg:bg-[linear-gradient(90deg,var(--color-background)_0%,color-mix(in_srgb,var(--color-background)_96%,transparent)_26%,color-mix(in_srgb,var(--color-background)_76%,transparent)_46%,color-mix(in_srgb,var(--color-background)_22%,transparent)_66%,transparent_84%)]"
          />

          <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-4 pb-6 pt-24 sm:px-8 sm:pb-9 sm:pt-28 lg:px-12 [@media(max-height:720px)]:lg:pb-6 [@media(max-height:720px)]:lg:pt-24">
            <div className="my-auto w-full max-w-[680px]">
              {/* Eyebrow */}
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="h-px w-8 shrink-0 bg-[var(--color-outline-variant)]"
                />
                <Skeleton shape="text" className="h-3 w-32" />
              </div>

              {/* Display Headline */}
              <div className="mt-5 space-y-3">
                <Skeleton className="h-10 w-11/12 sm:h-14 lg:h-[70px]" />
                <Skeleton className="h-10 w-4/5 sm:h-14 lg:h-[70px]" />
              </div>

              {/* Standfirst Copy */}
              <SkeletonText
                lines={2}
                className="mt-6 max-w-[540px]"
                lineClassName="h-4"
              />

              {/* CTA Buttons */}
              <div className="mt-7 flex flex-col items-stretch gap-3 min-[420px]:flex-row min-[420px]:flex-wrap min-[420px]:items-center sm:mt-9 sm:gap-5">
                <Skeleton className="h-11 w-full min-[420px]:w-44" />
                <Skeleton className="h-11 w-full min-[420px]:w-40" />
              </div>
            </div>

            {/* Bottom Principles Strip */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[color-mix(in_srgb,var(--color-outline-variant)_65%,transparent)] pt-4 sm:mt-8 sm:pt-5">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
                {[0, 1, 2].map((item) => (
                  <div key={item} className="flex items-center gap-2.5">
                    <Skeleton shape="circle" className="h-5 w-5" />
                    <div className="space-y-1.5">
                      <Skeleton shape="text" className="h-3 w-20" />
                      <Skeleton shape="text" className="h-2.5 w-14" />
                    </div>
                  </div>
                ))}
              </div>

              <Skeleton
                shape="text"
                className="hidden h-3.5 w-32 md:block"
              />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default HomeSkeleton;
