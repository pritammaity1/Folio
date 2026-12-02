import { Link } from "react-router-dom";
import { Icon } from "../../ui/Icon/Icon";

export function PublicFooter() {
  const currentYear = new Date().getFullYear();

  function handleBackToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <footer className="border-t border-[var(--color-outline-variant)] bg-[color-mix(in_srgb,var(--color-surface-container-low)_36%,var(--color-background))] text-[var(--color-on-surface)]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-start justify-between gap-4 px-4 py-5 sm:flex-row sm:items-center sm:px-8 lg:px-12">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5">
          <Link to="/" className="group inline-flex items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] bg-[var(--color-primary)] font-display text-[12px] font-semibold leading-none text-[var(--color-on-primary)] transition-transform duration-[var(--motion-fast)] group-hover:-translate-y-0.5">
              F
            </span>
            <span className="font-display text-[15px] font-semibold tracking-[-0.015em] text-[var(--color-on-surface)]">
              Folio
            </span>
          </Link>

          <span
            aria-hidden="true"
            className="text-[var(--color-outline-variant)]"
          >
            ·
          </span>

          <p className="font-mono text-[11px] text-[var(--color-on-surface-variant)]">
            © {currentYear} Folio Journal — Calm publishing for independent voices
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <nav
            aria-label="Footer navigation"
            className="flex items-center gap-4 font-body text-[12px] text-[var(--color-on-surface-variant)]"
          >
            <Link
              to="/blog"
              className="group inline-flex min-h-[34px] items-center transition-colors hover:text-[var(--color-on-surface)] sm:min-h-0"
            >
              <span className="editorial-underline-link">Journal</span>
            </Link>
            <Link
              to="/posts/new"
              className="group inline-flex min-h-[34px] items-center transition-colors hover:text-[var(--color-on-surface)] sm:min-h-0"
            >
              <span className="editorial-underline-link">Write</span>
            </Link>
            <Link
              to="/dashboard"
              className="group inline-flex min-h-[34px] items-center transition-colors hover:text-[var(--color-on-surface)] sm:min-h-0"
            >
              <span className="editorial-underline-link">Studio</span>
            </Link>
          </nav>

          <span
            aria-hidden="true"
            className="hidden h-3.5 w-px bg-[var(--color-outline-variant)] sm:block"
          />

          <button
            type="button"
            onClick={handleBackToTop}
            className="group inline-flex min-h-[34px] items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--color-on-surface-variant)] transition-colors hover:text-[var(--color-primary)] sm:min-h-0"
          >
            <span>Back to top</span>
            <Icon
              name="arrow-up"
              size={12}
              className="transition-transform duration-[var(--motion-fast)] group-hover:-translate-y-0.5"
            />
          </button>
        </div>
      </div>
    </footer>
  );
}

export default PublicFooter;
