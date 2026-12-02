export function RouteFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex items-center gap-3 font-body text-[13px] text-[var(--color-on-surface-variant)]">
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--color-outline-variant)] border-t-[var(--color-primary)]"
          aria-hidden="true"
        />
        <span>Loading...</span>
      </div>
    </div>
  );
}

export default RouteFallback;
