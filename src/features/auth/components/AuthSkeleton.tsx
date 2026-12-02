import Skeleton, { SkeletonText } from "../../../components/ui/Skeleton";
import { cn } from "../../../lib/cn";

export interface AuthSkeletonProps {
  variant?: "login" | "signup";
  className?: string;
}

function AuthFieldSkeleton({
  labelWidth = "w-14",
  showSecondaryLabel = false,
  inputHeight = "h-11",
}: {
  labelWidth?: string;
  showSecondaryLabel?: boolean;
  inputHeight?: string;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <Skeleton shape="text" className={cn("h-3", labelWidth)} />
        {showSecondaryLabel && <Skeleton shape="text" className="h-3 w-24" />}
      </div>
      <Skeleton className={cn("w-full", inputHeight)} />
    </div>
  );
}

export function AuthSkeleton({
  variant = "login",
  className,
}: AuthSkeletonProps) {
  const isSignup = variant === "signup";

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={isSignup ? "Loading sign up page" : "Loading sign in page"}
      className={cn(
        "min-h-dvh w-full bg-[var(--color-background)] text-[var(--color-on-surface)]",
        className,
      )}
    >
      <span className="sr-only">
        {isSignup ? "Loading sign up form..." : "Loading sign in form..."}
      </span>

      <main className="grid min-h-dvh w-full lg:h-dvh lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:overflow-hidden">
        {/* Left Editorial Cover Skeleton */}
        <aside className="relative flex min-h-[340px] flex-col justify-between gap-8 overflow-hidden bg-[var(--color-surface-container-low)] p-6 sm:p-9 lg:h-dvh lg:min-h-0">
          <Skeleton className="absolute inset-0 h-full w-full rounded-none" />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_25%,color-mix(in_srgb,var(--color-background)_35%,transparent)_100%)]"
          />

          <div className="relative z-10 flex items-center gap-3">
            <Skeleton className="h-10 w-10" />
            <Skeleton className="h-6 w-20" />
          </div>

          <div className="relative z-10 space-y-5">
            <div className="max-w-[440px]">
              <Skeleton shape="text" className="mb-3.5 h-3 w-28" />
              <div className="space-y-2.5">
                <Skeleton className="h-8 w-11/12 sm:h-10" />
                <Skeleton className="h-8 w-3/4 sm:h-10" />
              </div>

              <div className="mt-5 flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-2 h-px w-7 shrink-0 bg-[var(--color-outline-variant)]"
                />
                <div className="space-y-1.5">
                  <Skeleton shape="text" className="h-3 w-28" />
                  <Skeleton shape="text" className="h-2.5 w-40" />
                </div>
              </div>
            </div>

            <div className="hidden items-center gap-3 sm:flex">
              <Skeleton shape="text" className="h-2.5 w-20" />
              <Skeleton shape="text" className="h-2.5 w-24" />
              <Skeleton shape="text" className="h-2.5 w-20" />
            </div>
          </div>
        </aside>

        {/* Right Form Panel Skeleton */}
        <section className="flex min-w-0 flex-col bg-[var(--color-surface)] px-4 py-5 sm:px-10 sm:py-7 lg:h-dvh lg:overflow-y-auto lg:px-14">
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <Skeleton shape="text" className="h-3 w-24" />

            <div className="flex items-center gap-3">
              <Skeleton className="h-9 w-9" />
              <Skeleton shape="text" className="h-4 w-24" />
            </div>
          </div>

          <div className="mx-auto my-auto w-full max-w-[460px] py-4 sm:py-6">
            <header className="mb-5">
              <Skeleton className="h-9 w-full max-w-[240px] sm:h-11 sm:max-w-[288px]" />
              <SkeletonText
                lines={isSignup ? 2 : 1}
                className="mt-3 max-w-sm"
                lineClassName="h-3.5"
              />
            </header>

            <Skeleton className="h-11 w-full" />

            <div className="my-4 flex items-center gap-3">
              <span className="h-px flex-1 bg-[var(--color-outline-variant)]" />
              <Skeleton shape="text" className="h-2.5 w-24" />
              <span className="h-px flex-1 bg-[var(--color-outline-variant)]" />
            </div>

            {isSignup ? (
              <div className="space-y-3">
                <AuthFieldSkeleton labelWidth="w-16" inputHeight="h-10" />
                <AuthFieldSkeleton labelWidth="w-12" inputHeight="h-10" />

                <div className="grid gap-3 sm:grid-cols-2">
                  <AuthFieldSkeleton labelWidth="w-16" inputHeight="h-10" />
                  <AuthFieldSkeleton labelWidth="w-28" inputHeight="h-10" />
                </div>

                <div className="rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] px-3 py-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Skeleton shape="text" className="h-2.5 w-28" />
                    <Skeleton shape="text" className="h-2.5 w-20" />
                  </div>
                  <div className="mt-2 grid grid-cols-5 gap-1.5">
                    {[1, 2, 3, 4, 5].map((segment) => (
                      <Skeleton key={segment} shape="pill" className="h-1 w-full" />
                    ))}
                  </div>
                  <Skeleton shape="text" className="mt-2 h-2.5 w-full max-w-64" />
                </div>

                <div className="flex items-start gap-2 pt-0.5">
                  <Skeleton className="mt-0.5 h-4 w-4 shrink-0" />
                  <Skeleton shape="text" className="h-3.5 min-w-0 flex-1 max-w-64" />
                </div>

                <Skeleton className="h-11 w-full" />
              </div>
            ) : (
              <div className="space-y-3.5">
                <AuthFieldSkeleton labelWidth="w-12" inputHeight="h-11" />
                <AuthFieldSkeleton
                  labelWidth="w-16"
                  showSecondaryLabel
                  inputHeight="h-11"
                />

                <div className="flex items-center gap-2 pt-0.5">
                  <Skeleton className="h-4 w-4 shrink-0" />
                  <Skeleton shape="text" className="h-3 w-44" />
                </div>

                <Skeleton className="h-11 w-full" />
              </div>
            )}

            <div className="mt-5 flex justify-center">
              <Skeleton shape="text" className="h-3.5 w-48" />
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-start justify-between gap-3 border-t border-[var(--color-outline-variant)] pt-3 sm:flex-row sm:items-center">
            <Skeleton shape="text" className="h-2.5 w-40" />
            <Skeleton shape="text" className="h-2.5 w-32" />
          </div>
        </section>
      </main>
    </div>
  );
}

export default AuthSkeleton;
