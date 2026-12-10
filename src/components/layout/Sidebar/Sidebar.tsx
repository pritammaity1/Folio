import { useState } from "react";
import { Link } from "react-router-dom";
import * as Tooltip from "@radix-ui/react-tooltip";
import { Icon } from "../../ui/Icon/Icon";
import { navigation } from "../../../config/navigation";
import { SidebarItem } from "./SidebarItem";
import { SidebarSection } from "./SidebarSection";
import { useAuth } from "../../../features/auth/hooks/useAuth";
import { getDisplayName, getInitials } from "../../../utils/format";
import { cn } from "../../../lib/cn";

interface SidebarProps {
  onOpenCommand?: () => void;
}

export function Sidebar({ onOpenCommand }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAuth();

  const userName = getDisplayName(user?.displayName, user?.email, "Editor");
  const userInitial = getInitials(userName, "E");

  return (
    <Tooltip.Provider>
      <aside
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 self-start flex-col overflow-hidden",
          "border-r border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] lg:flex",
          "transition-[width] duration-[var(--motion-slow)] ease-[var(--ease-standard)]",
          collapsed ? "w-[72px]" : "w-[244px]",
        )}
      >
        {/* Brand Header */}
        <div
          className={cn(
            "flex h-[var(--header-height)] shrink-0 items-center border-b border-[var(--color-outline-variant)]",
            collapsed ? "justify-center px-2" : "justify-between gap-2 px-3",
          )}
        >
          {!collapsed ? (
            <Link
              to="/"
              className="group flex min-w-0 items-center gap-2.5 rounded-[var(--radius-sm)] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-primary)] text-[var(--color-on-primary)] shadow-[var(--shadow-xs)] transition-transform duration-[var(--motion-fast)] group-hover:-translate-y-px">
                <span className="font-display text-[18px] font-semibold leading-none">
                  F
                </span>
              </span>
              <div className="flex min-w-0 flex-col justify-center">
                <span className="block truncate font-display text-[19px] font-semibold leading-[1.05] tracking-[-0.02em] text-[var(--color-on-surface)]">
                  Folio
                </span>
                <span className="mt-1 block truncate font-mono text-[9px] leading-none uppercase tracking-[0.14em] text-[var(--color-on-surface-variant)]">
                  CMS Studio
                </span>
              </div>
            </Link>
          ) : (
            <button
              type="button"
              aria-label="Expand sidebar"
              title="Expand sidebar"
              onClick={() => setCollapsed(false)}
              className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-primary)] text-[var(--color-on-primary)] shadow-[var(--shadow-xs)] transition-colors hover:bg-[var(--color-primary-container)]"
            >
              <span className="font-display text-[17px] font-semibold leading-none">
                F
              </span>
            </button>
          )}

          {!collapsed && (
            <button
              type="button"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              onClick={() => setCollapsed(true)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-on-surface-variant)] transition-colors hover:bg-[var(--color-surface-container)] hover:text-[var(--color-on-surface)]"
            >
              <Icon name="chevron-left" size={16} />
            </button>
          )}
        </div>

        {/* Studio Quick Actions */}
        <div
          className={cn(
            "shrink-0 space-y-2 pt-3.5 pb-2",
            collapsed ? "px-2.5" : "px-3",
          )}
        >
          <Link
            to="/posts/new"
            title={collapsed ? "New Story" : undefined}
            aria-label={collapsed ? "New Story" : undefined}
            className={cn(
              "flex h-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-primary)] font-body text-[12px] font-semibold text-[var(--color-on-primary)] shadow-[var(--shadow-xs)] transition-[background-color,box-shadow] duration-[var(--motion-fast)] hover:bg-[var(--color-primary-container)]",
              collapsed ? "w-full px-0" : "w-full gap-2 px-3",
            )}
          >
            <Icon name="pencil" size={14} strokeWidth={1.9} />
            {!collapsed && <span>New Story</span>}
          </Link>

          {onOpenCommand && !collapsed && (
            <button
              type="button"
              onClick={onOpenCommand}
              className="flex h-8 w-full items-center justify-between rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-2.5 font-body text-[11px] text-[var(--color-on-surface-variant)] transition-colors hover:border-[var(--color-outline)] hover:text-[var(--color-on-surface)]"
            >
              <span className="flex items-center gap-2">
                <Icon name="search" size={13} />
                <span>Search studio...</span>
              </span>
              <kbd className="rounded border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] px-1 font-mono text-[9px]">
                ⌘K
              </kbd>
            </button>
          )}
        </div>

        {/* Navigation Sections */}
        <nav
          aria-label="Studio navigation"
          className={cn(
            "min-h-0 flex-1 overflow-x-hidden overflow-y-auto py-2",
            collapsed ? "px-2.5" : "px-3",
          )}
        >
          {navigation.map((section) => (
            <SidebarSection
              key={section.label}
              label={section.label}
              collapsed={collapsed}
            >
              {section.items.map((item) => (
                <SidebarItem
                  key={item.path}
                  label={item.label}
                  path={item.path}
                  icon={item.icon}
                  collapsed={collapsed}
                />
              ))}
            </SidebarSection>
          ))}
        </nav>

        {/* Bottom Studio Footer */}
        <div
          className={cn(
            "shrink-0 space-y-2 border-t border-[var(--color-outline-variant)] py-2.5",
            collapsed ? "px-2.5" : "px-3",
          )}
        >
          {!collapsed && (
            <Link
              to="/blog"
              className="flex items-center justify-between rounded-[var(--radius-sm)] px-2.5 py-1.5 font-body text-[11px] font-medium text-[var(--color-on-surface-variant)] transition-colors hover:bg-[var(--color-surface-container)] hover:text-[var(--color-on-surface)]"
            >
              <span className="flex min-w-0 items-center gap-2">
                <Icon name="external-link" size={13} className="shrink-0" />
                <span className="truncate">Public Journal</span>
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[9px] text-[var(--color-success)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-success)]" />
                LIVE
              </span>
            </Link>
          )}

          {collapsed ? (
            <button
              type="button"
              aria-label="Expand sidebar"
              title="Expand sidebar"
              onClick={() => setCollapsed(false)}
              className="flex h-9 w-full items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-on-surface-variant)] transition-colors hover:bg-[var(--color-surface-container)] hover:text-[var(--color-on-surface)]"
            >
              <Icon name="chevron-right" size={17} />
            </button>
          ) : (
            <Link
              to="/settings"
              className="flex items-center gap-2.5 rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-2 transition-colors hover:border-[var(--color-outline)]"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] font-body text-[11px] font-bold text-[var(--color-on-primary)]">
                {userInitial}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-body text-[12px] font-semibold leading-tight text-[var(--color-on-surface)]">
                  {userName}
                </p>
                <p className="truncate font-mono text-[9px] text-[var(--color-on-surface-variant)]">
                  Studio Settings
                </p>
              </div>
            </Link>
          )}
        </div>
      </aside>
    </Tooltip.Provider>
  );
}

export default Sidebar;
