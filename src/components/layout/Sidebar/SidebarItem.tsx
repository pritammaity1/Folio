import { NavLink, useLocation, useMatch, useResolvedPath } from "react-router-dom";
import * as Tooltip from "@radix-ui/react-tooltip";
import { Icon } from "../../ui/Icon/Icon";
import type { IconName } from "../../ui/Icon/Icon";
import { cn } from "../../../lib/cn";

interface SidebarItemProps {
  label: string;
  path: string;
  icon: IconName;
  collapsed?: boolean;
}

export function SidebarItem({
  label,
  path,
  icon,
  collapsed = false,
}: SidebarItemProps) {
  const { pathname } = useLocation();
  const isExactRoute =
    path === "/dashboard" ||
    path === "/blog" ||
    path === "/posts" ||
    path === "/posts/new" ||
    path === "/media" ||
    path === "/settings";

  const resolved = useResolvedPath(path);
  const match = useMatch({ path: resolved.pathname, end: isExactRoute });
  const isPostsDetailRoute =
    path === "/posts" &&
    pathname.startsWith("/posts/") &&
    !pathname.startsWith("/posts/new");
  const isActive = Boolean(match) || isPostsDetailRoute;

  const link = (
    <NavLink
      to={path}
      end={isExactRoute}
      aria-label={collapsed ? label : undefined}
      className={cn(
        "group relative flex min-h-9 w-full min-w-0 items-center rounded-[var(--radius-sm)] font-body text-[13px]",
        "transition-[background-color,color,border-color,box-shadow] duration-[var(--motion-fast)] ease-[var(--ease-standard)]",
        "focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2",
        collapsed ? "justify-center px-0" : "gap-2.5 px-3",
        isActive
          ? "border border-[var(--color-outline-variant)] bg-[var(--color-surface)] font-semibold text-[var(--color-on-surface)] shadow-[var(--shadow-xs)]"
          : "border border-transparent font-medium text-[var(--color-on-surface-variant)] hover:bg-[var(--color-surface-container)] hover:text-[var(--color-on-surface)]",
      )}
    >
      {isActive && !collapsed && (
        <span
          aria-hidden="true"
          className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-r-full bg-[var(--color-primary)]"
        />
      )}
      <Icon
        name={icon}
        size={16}
        strokeWidth={isActive ? 2 : 1.75}
        className={cn(
          "shrink-0 transition-colors",
          isActive
            ? "text-[var(--color-primary)]"
            : "text-[var(--color-on-surface-variant)] group-hover:text-[var(--color-on-surface)]",
        )}
      />
      {!collapsed && <span className="min-w-0 truncate">{label}</span>}
    </NavLink>
  );

  if (!collapsed) {
    return link;
  }

  return (
    <Tooltip.Root delayDuration={180}>
      <Tooltip.Trigger asChild>{link}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="right"
          sideOffset={10}
          className="z-[var(--z-dropdown)] rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-2.5 py-1.5 font-body text-[11px] font-semibold text-[var(--color-on-surface)] shadow-[var(--shadow-md)]"
        >
          {label}
          <Tooltip.Arrow className="fill-[var(--color-outline-variant)]" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

export default SidebarItem;
