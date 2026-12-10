import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Icon } from "../../ui/Icon/Icon";

interface PublicUserMenuProps {
  userName: string;
  userEmail: string;
  userInitial: string;
  onNavigate: (path: string) => void;
  onSignOut: () => void | Promise<void>;
}

export function PublicUserMenu({
  userName,
  userEmail,
  userInitial,
  onNavigate,
  onSignOut,
}: PublicUserMenuProps) {
  return (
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
              {userEmail}
            </p>
          </div>

          <DropdownMenu.Item
            onSelect={() => onNavigate("/dashboard")}
            className="mt-1 flex cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 font-body text-[12px] font-medium text-[var(--color-on-surface)] outline-none hover:bg-[var(--color-surface-container-low)]"
          >
            <Icon name="dashboard" size={14} />
            <span>Dashboard</span>
          </DropdownMenu.Item>

          <DropdownMenu.Item
            onSelect={() => onNavigate("/posts/new")}
            className="flex cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 font-body text-[12px] font-medium text-[var(--color-on-surface)] outline-none hover:bg-[var(--color-surface-container-low)]"
          >
            <Icon name="pencil" size={14} />
            <span>Write Story</span>
          </DropdownMenu.Item>

          <DropdownMenu.Item
            onSelect={() => onNavigate("/settings")}
            className="flex cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 font-body text-[12px] font-medium text-[var(--color-on-surface)] outline-none hover:bg-[var(--color-surface-container-low)]"
          >
            <Icon name="settings" size={14} />
            <span>Settings</span>
          </DropdownMenu.Item>

          <DropdownMenu.Separator className="my-1 h-px bg-[var(--color-outline-variant)]" />

          <DropdownMenu.Item
            onSelect={() => void onSignOut()}
            className="flex cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 font-body text-[12px] font-medium text-[var(--color-error)] outline-none hover:bg-[color-mix(in_srgb,var(--color-error)_8%,transparent)]"
          >
            <Icon name="logout" size={14} />
            <span>Log out</span>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export default PublicUserMenu;
