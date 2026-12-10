import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { toast } from "react-toastify";

import { Icon } from "../../ui/Icon/Icon";
import ThemeToggle from "../../ui/ThemeToggle";
import { useAuth } from "../../../features/auth/hooks/useAuth";
import { signOutUser } from "../../../services/firebase/auth";
import { getDisplayName, getInitials } from "../../../utils/format";

interface HeaderProps {
  title?: string;
  onOpenCommand?: () => void;
}

const routeTitles: Array<{ pattern: RegExp; title: string; parent?: string }> = [
  { pattern: /^\/dashboard$/, title: "Overview" },
  { pattern: /^\/blog$/, title: "Journal" },
  { pattern: /^\/posts$/, title: "Stories" },
  { pattern: /^\/posts\/new$/, title: "New Story", parent: "Stories" },
  { pattern: /^\/posts\/[^/]+\/edit$/, title: "Edit Story", parent: "Stories" },
  { pattern: /^\/posts\/[^/]+$/, title: "Story Preview", parent: "Stories" },
  { pattern: /^\/media$/, title: "Media Library" },
  { pattern: /^\/settings/, title: "Settings" },
];

function getRouteMeta(pathname: string): { title: string; parent?: string } {
  return (
    routeTitles.find((route) => route.pattern.test(pathname)) ?? {
      title: "Folio",
      parent: undefined,
    }
  );
}

export function Header({ title, onOpenCommand }: HeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loggingOut, setLoggingOut] = useState(false);

  const routeMeta = useMemo(() => {
    const found = getRouteMeta(location.pathname);
    return {
      title: title?.trim() || found.title,
      parent: found.parent,
    };
  }, [location.pathname, title]);

  const userName = getDisplayName(user?.displayName, user?.email, "Editor");
  const userInitial = getInitials(userName, "E");

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);

    try {
      await signOutUser();
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Failed to sign out.", error);
      toast.error("Unable to sign out right now. Please try again.");
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-[var(--z-header)] flex h-[var(--header-height)] shrink-0 items-center border-b border-[var(--color-outline-variant)] bg-[var(--color-background)]">
      <div className="flex h-full min-w-0 flex-1 items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            to="/dashboard"
            aria-label="Go to Dashboard"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-primary)] text-[var(--color-on-primary)] lg:hidden"
          >
            <span className="font-display text-[14px] font-semibold leading-none">
              F
            </span>
          </Link>

          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 items-center gap-2 font-body text-[13px]"
          >
            <Link
              to="/dashboard"
              className="hidden font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--color-on-surface-variant)] transition-colors hover:text-[var(--color-primary)] sm:inline"
            >
              Studio
            </Link>
            <span
              className="hidden text-[var(--color-outline)] sm:inline"
              aria-hidden="true"
            >
              /
            </span>

            {routeMeta.parent && (
              <>
                <Link
                  to="/posts"
                  className="hidden shrink-0 whitespace-nowrap text-[var(--color-on-surface-variant)] transition-colors hover:text-[var(--color-primary)] sm:inline"
                >
                  {routeMeta.parent}
                </Link>
                <span
                  className="hidden shrink-0 text-[var(--color-outline)] sm:inline"
                  aria-hidden="true"
                >
                  /
                </span>
              </>
            )}

            <span className="truncate font-semibold text-[var(--color-on-surface)]">
              {routeMeta.title}
            </span>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {onOpenCommand && (
            <>
              <button
                type="button"
                onClick={onOpenCommand}
                aria-label="Open quick jump menu"
                title="Quick jump (⌘K)"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] text-[var(--color-on-surface-variant)] shadow-[var(--shadow-xs)] transition-colors hover:border-[var(--color-outline)] hover:text-[var(--color-on-surface)] sm:hidden"
              >
                <Icon name="search" size={15} />
              </button>
              <button
                type="button"
                onClick={onOpenCommand}
                aria-label="Open quick jump menu"
                className="hidden h-9 items-center gap-2.5 rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-3 font-body text-[12px] text-[var(--color-on-surface-variant)] shadow-[var(--shadow-xs)] transition-colors hover:border-[var(--color-outline)] hover:text-[var(--color-on-surface)] sm:inline-flex"
              >
                <Icon name="search" size={14} />
                <span>Command</span>
                <kbd className="rounded border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] px-1.5 py-0.5 font-mono text-[10px]">
                  ⌘K
                </kbd>
              </button>
            </>
          )}

          <ThemeToggle variant="compact" />

          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button
                type="button"
                aria-label={`Open ${userName} account menu`}
                title={userName}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-primary)] font-body text-[12px] font-bold text-[var(--color-on-primary)] shadow-[var(--shadow-xs)] transition-[background-color,box-shadow,transform] duration-[var(--motion-fast)] hover:bg-[var(--color-primary-container)] hover:shadow-[var(--shadow-sm)] active:translate-y-px focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2"
              >
                <span aria-hidden="true">{userInitial}</span>
              </button>
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="end"
                sideOffset={8}
                collisionPadding={8}
                className="z-[var(--z-dropdown)] w-[210px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-1.5 shadow-[var(--shadow-lg)] animate-[fadeIn_140ms_ease-out]"
              >
                <div className="px-3 py-2">
                  <p className="truncate font-body text-[12px] font-semibold text-[var(--color-on-surface)]">
                    {userName}
                  </p>
                  {user?.email && (
                    <p className="mt-0.5 truncate font-body text-[11px] text-[var(--color-on-surface-variant)]">
                      {user.email}
                    </p>
                  )}
                </div>

                <DropdownMenu.Separator className="my-1 h-px bg-[var(--color-outline-variant)]" />

                <DropdownMenu.Item
                  onSelect={() => navigate("/blog")}
                  className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 font-body text-[12px] font-medium text-[var(--color-on-surface)] outline-none hover:bg-[var(--color-surface-container-low)] hover:text-[var(--color-primary)] focus:bg-[var(--color-surface-container-low)]"
                >
                  <Icon name="book-open" size={14} />
                  <span>View Journal</span>
                </DropdownMenu.Item>

                <DropdownMenu.Item
                  onSelect={() => navigate("/settings")}
                  className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 font-body text-[12px] font-medium text-[var(--color-on-surface)] outline-none hover:bg-[var(--color-surface-container-low)] hover:text-[var(--color-primary)] focus:bg-[var(--color-surface-container-low)]"
                >
                  <Icon name="settings" size={14} />
                  <span>Settings</span>
                </DropdownMenu.Item>

                <DropdownMenu.Separator className="my-1 h-px bg-[var(--color-outline-variant)]" />

                <DropdownMenu.Item
                  disabled={loggingOut}
                  onSelect={() => void handleLogout()}
                  className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 font-body text-[12px] font-medium text-[var(--color-error)] outline-none hover:bg-[color-mix(in_srgb,var(--color-error)_8%,transparent)] focus:bg-[color-mix(in_srgb,var(--color-error)_8%,transparent)] disabled:pointer-events-none disabled:opacity-50"
                >
                  <Icon name="logout" size={14} />
                  <span>{loggingOut ? "Signing out..." : "Log out"}</span>
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      </div>
    </header>
  );
}

export default Header;
