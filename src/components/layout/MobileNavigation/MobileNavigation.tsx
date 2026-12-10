import { NavLink, useLocation } from "react-router-dom";
import { navigation } from "../../../config/navigation";
import { Icon } from "../../ui/Icon/Icon";
import { cn } from "../../../lib/cn";

const mobileItems = [
  navigation[0].items.find((item) => item.path === "/dashboard"),
  navigation[1].items.find((item) => item.path === "/posts"),
  navigation[1].items.find((item) => item.path === "/posts/new"),
  navigation[2].items.find((item) => item.path === "/media"),
  navigation[3].items.find((item) => item.path === "/settings"),
].filter((item): item is NonNullable<typeof item> => Boolean(item));

export function MobileNavigation() {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-[var(--z-mobile-navigation)] border-t border-[var(--color-outline-variant)] bg-[color-mix(in_srgb,var(--color-surface)_94%,transparent)] px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto flex h-[var(--mobile-navigation-height)] max-w-lg items-center justify-around gap-1">
        {mobileItems.map((item) => {
          const isPostsDetail =
            item.path === "/posts" &&
            pathname.startsWith("/posts/") &&
            !pathname.startsWith("/posts/new");

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/posts" || item.path === "/dashboard"}
              className={({ isActive }) => {
                const active = isActive || isPostsDetail;
                return cn(
                  "flex min-h-[44px] min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-[var(--radius-sm)] px-1 py-1 font-body text-[10px] font-medium transition-colors duration-[var(--motion-fast)]",
                  "focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2",
                  active
                    ? "text-[var(--color-primary)] font-semibold"
                    : "text-[var(--color-on-surface-variant)] hover:text-[var(--color-on-surface)]",
                );
              }}
            >
              {({ isActive }) => {
                const active = isActive || isPostsDetail;
                return (
                  <>
                    <Icon
                      name={item.icon}
                      size={18}
                      strokeWidth={active ? 2.1 : 1.75}
                    />
                    <span className="w-full max-w-full truncate text-center">
                      {item.label}
                    </span>
                  </>
                );
              }}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

export default MobileNavigation;
