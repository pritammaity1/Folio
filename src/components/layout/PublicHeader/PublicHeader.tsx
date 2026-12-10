import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { signOut } from "firebase/auth";
import { useAuth } from "../../../features/auth/hooks/useAuth";
import { auth } from "../../../services/firebase/auth";
import { Icon } from "../../ui/Icon/Icon";
import Skeleton from "../../ui/Skeleton";
import ThemeToggle from "../../ui/ThemeToggle";
import Button from "../../ui/Button";
import { cn } from "../../../lib/cn";
import { getDisplayName, getInitials } from "../../../utils/format";

const navigationItems = [
  { label: "Home", path: "/" },
  { label: "Journal", path: "/blog" },
];

interface PublicHeaderProps {
  onOpenCommand?: () => void;
}

export function PublicHeader({ onOpenCommand }: PublicHeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading: authLoading } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHome = location.pathname === "/";
  const userName = getDisplayName(user?.displayName, user?.email, "Author");
  const userInitial = getInitials(userName, "A");

  useEffect(() => {
    if (!isHome) {
      return;
    }

    const handleScroll = () => {
      setScrolled(window.scrollY > 16);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHome]);

  function handleNavigate(path: string) {
    setMobileOpen(false);
    navigate(path);
  }

  async function handleSignOut() {
    try {
      await signOut(auth);
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Failed to sign out.", error);
    }
  }

  const isTransparentTop = isHome && !scrolled;

  return (
    <header
      className={cn(
        "z-[var(--z-header)] w-full border-b transition-[background-color,backdrop-filter,box-shadow,border-color] duration-[var(--motion-normal)]",
        isHome ? "fixed left-0 top-0" : "sticky top-0",
        isTransparentTop
          ? "border-[color-mix(in_srgb,var(--color-outline-variant)_45%,transparent)] bg-[color-mix(in_srgb,var(--color-background)_72%,transparent)] backdrop-blur-md"
          : "border-[var(--color-outline-variant)] bg-[var(--color-background)] shadow-[var(--shadow-xs)]",
      )}
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <div className="relative flex h-[70px] items-center justify-between gap-2 sm:gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center">
          <button
            type="button"
            aria-label="Go to Folio home"
            onClick={() => handleNavigate("/")}
            className="group flex shrink-0 items-center gap-2.5 lg:justify-self-start"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-primary)] text-[var(--color-on-primary)] shadow-[var(--shadow-xs)] transition-transform duration-[var(--motion-fast)] group-hover:-translate-y-0.5">
              <span className="font-display text-[17px] font-semibold leading-none">
                F
              </span>
            </span>

            <span className="font-display text-[22px] font-semibold tracking-[-0.02em] text-[var(--color-on-surface)]">
              Folio
            </span>
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-2 lg:flex lg:justify-self-center"
          >
            {navigationItems.map((item) => {
              const isActive =
                item.path === "/"
                  ? location.pathname === "/"
                  : location.pathname.startsWith(item.path);

              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNavigate(item.path)}
                  className={cn(
                    "relative px-5 py-2 font-body text-[15px] font-medium transition-colors duration-[var(--motion-fast)]",
                    isActive
                      ? "text-[var(--color-on-surface)] font-semibold"
                      : "text-[var(--color-on-surface-variant)] hover:text-[var(--color-on-surface)]",
                  )}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className="absolute bottom-0.5 left-1/2 h-[2px] w-6 -translate-x-1/2 rounded-full bg-[var(--color-primary)]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="hidden items-center gap-3 lg:flex lg:justify-self-end">
            {onOpenCommand && (
              <button
                type="button"
                onClick={onOpenCommand}
                aria-label="Open quick jump menu"
                title="Quick jump (⌘K)"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-3.5 font-mono text-[11px] font-medium text-[var(--color-on-surface-variant)] shadow-[var(--shadow-xs)] transition-colors hover:border-[var(--color-outline)] hover:bg-[var(--color-surface-container-low)] hover:text-[var(--color-on-surface)]"
              >
                <span className="text-[13px] leading-none" aria-hidden="true">
                  ⌘
                </span>
                <span className="leading-none">K</span>
              </button>
            )}

            <ThemeToggle variant="compact" />

            <span
              className="mx-1 h-5 w-px bg-[var(--color-outline-variant)]"
              aria-hidden="true"
            />

            {authLoading ? (
              <div className="flex items-center gap-2">
                <Skeleton className="h-9 w-20" />
                <Skeleton className="h-9 w-28" />
              </div>
            ) : user ? (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  onClick={() => handleNavigate("/dashboard")}
                  className="h-9 px-4 text-[12px]"
                >
                  Studio
                </Button>

                <DropdownMenu.Root>
                  <DropdownMenu.Trigger asChild>
                    <button
                      type="button"
                      aria-label="Open profile menu"
                      className="flex h-9 items-center gap-2 rounded-full border border-[var(--color-outline-variant)] bg-[var(--color-surface)] py-1 pl-1 pr-2.5 shadow-[var(--shadow-xs)] transition-colors hover:border-[var(--color-outline)]"
                    >
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-primary)] font-body text-[10px] font-bold text-[var(--color-on-primary)]">
                        {userInitial}
                      </span>
                      <span className="max-w-24 truncate font-body text-[12px] font-medium text-[var(--color-on-surface)]">
                        {userName}
                      </span>
                      <Icon
                        name="chevron-down"
                        size={13}
                        className="text-[var(--color-on-surface-variant)]"
                      />
                    </button>
                  </DropdownMenu.Trigger>

                  <DropdownMenu.Portal>
                    <DropdownMenu.Content
                      align="end"
                      sideOffset={8}
                      className="z-[var(--z-dropdown)] w-48 overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-1.5 shadow-[var(--shadow-lg)] animate-[fadeIn_140ms_ease-out]"
                    >
                      <div className="border-b border-[var(--color-outline-variant)] px-3 py-2">
                        <p className="truncate font-body text-[12px] font-semibold text-[var(--color-on-surface)]">
                          {userName}
                        </p>
                        <p className="mt-0.5 truncate font-body text-[10px] text-[var(--color-on-surface-variant)]">
                          {user.email ?? ""}
                        </p>
                      </div>

                      <DropdownMenu.Item
                        onSelect={() => handleNavigate("/dashboard")}
                        className="mt-1 flex cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 font-body text-[12px] font-medium text-[var(--color-on-surface)] outline-none hover:bg-[var(--color-surface-container-low)]"
                      >
                        <Icon name="dashboard" size={14} />
                        <span>Dashboard</span>
                      </DropdownMenu.Item>

                      <DropdownMenu.Item
                        onSelect={() => handleNavigate("/posts/new")}
                        className="flex cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 font-body text-[12px] font-medium text-[var(--color-on-surface)] outline-none hover:bg-[var(--color-surface-container-low)]"
                      >
                        <Icon name="pencil" size={14} />
                        <span>Write Story</span>
                      </DropdownMenu.Item>

                      <DropdownMenu.Item
                        onSelect={() => handleNavigate("/settings")}
                        className="flex cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 font-body text-[12px] font-medium text-[var(--color-on-surface)] outline-none hover:bg-[var(--color-surface-container-low)]"
                      >
                        <Icon name="settings" size={14} />
                        <span>Settings</span>
                      </DropdownMenu.Item>

                      <DropdownMenu.Separator className="my-1 h-px bg-[var(--color-outline-variant)]" />

                      <DropdownMenu.Item
                        onSelect={() => void handleSignOut()}
                        className="flex cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 font-body text-[12px] font-medium text-[var(--color-error)] outline-none hover:bg-[color-mix(in_srgb,var(--color-error)_8%,transparent)]"
                      >
                        <Icon name="logout" size={14} />
                        <span>Log out</span>
                      </DropdownMenu.Item>
                    </DropdownMenu.Content>
                  </DropdownMenu.Portal>
                </DropdownMenu.Root>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  onClick={() => handleNavigate("/login")}
                  className="h-9 px-4 text-[12px]"
                >
                  Login
                </Button>
                <Button
                  variant="primary"
                  onClick={() => handleNavigate("/signup")}
                  className="h-9 px-4 text-[12px]"
                >
                  Start Writing
                </Button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3 lg:hidden">
            {onOpenCommand && (
              <button
                type="button"
                onClick={onOpenCommand}
                aria-label="Open quick jump menu"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-3 font-mono text-[11px] font-medium text-[var(--color-on-surface-variant)] shadow-[var(--shadow-xs)] transition-colors hover:border-[var(--color-outline)] hover:bg-[var(--color-surface-container-low)] hover:text-[var(--color-on-surface)] sm:h-9 sm:px-3.5"
              >
                <span className="text-[13px] leading-none" aria-hidden="true">
                  ⌘
                </span>
                <span className="leading-none">K</span>
              </button>
            )}
            <ThemeToggle variant="compact" />
            <button
              type="button"
              aria-label={
                mobileOpen ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((value) => !value)}
              className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] text-[var(--color-on-surface-variant)] hover:text-[var(--color-on-surface)] sm:h-9 sm:w-9"
            >
              <Icon name={mobileOpen ? "x" : "menu"} size={18} />
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="max-h-[calc(100dvh-71px)] overflow-y-auto border-t border-[var(--color-outline-variant)] py-4 lg:hidden">
            <nav aria-label="Mobile navigation" className="space-y-1">
              {navigationItems.map((item) => {
                const isActive =
                  item.path === "/"
                    ? location.pathname === "/"
                    : location.pathname.startsWith(item.path);

                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => handleNavigate(item.path)}
                    className={cn(
                      "flex min-h-[44px] w-full items-center justify-between rounded-[var(--radius-sm)] px-3 py-2.5 text-left font-body text-[13px] font-medium",
                      isActive
                        ? "bg-[var(--color-surface-container-low)] text-[var(--color-primary)] font-semibold"
                        : "text-[var(--color-on-surface-variant)] hover:bg-[var(--color-surface-container-low)]",
                    )}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="mt-3 grid grid-cols-1 gap-2 border-t border-[var(--color-outline-variant)] pt-3 min-[360px]:grid-cols-2">
              {authLoading ? (
              <div className="flex items-center gap-2">
                <Skeleton className="h-9 w-20" />
                <Skeleton className="h-9 w-28" />
              </div>
            ) : user ? (
                <>
                  <Button
                    variant="outline"
                    onClick={() => handleNavigate("/dashboard")}
                  >
                    Dashboard
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => handleNavigate("/settings")}
                  >
                    Settings
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="outline"
                    onClick={() => handleNavigate("/login")}
                  >
                    Login
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => handleNavigate("/signup")}
                  >
                    Start Writing
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

export default PublicHeader;
