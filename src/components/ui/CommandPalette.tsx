import { useEffect, useState } from "react";
import { Command } from "cmdk";
import * as RadixDialog from "@radix-ui/react-dialog";
import { useNavigate } from "react-router-dom";
import { Icon, type IconName } from "./Icon/Icon";
import { useAuth } from "../../features/auth/hooks/useAuth";
import { useTheme } from "../../hooks/useTheme";

interface CommandItemConfig {
  label: string;
  hint?: string;
  icon: IconName;
  action: () => void;
  keywords?: string[];
}

interface CommandPaletteProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function CommandPalette({
  open: controlledOpen,
  onOpenChange,
}: CommandPaletteProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = onOpenChange ?? setUncontrolledOpen;

  const navigate = useNavigate();
  const { user } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(!open);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, setOpen]);

  function runAndClose(callback: () => void) {
    setOpen(false);
    callback();
  }

  const navigationItems: CommandItemConfig[] = [
    {
      label: "Home",
      hint: "Landing",
      icon: "leaf",
      action: () => navigate("/"),
      keywords: ["landing", "start"],
    },
    {
      label: "Folio Journal",
      hint: "Public stories",
      icon: "blog",
      action: () => navigate("/blog"),
      keywords: ["articles", "read", "magazine"],
    },
    ...(user
      ? [
          {
            label: "Dashboard",
            hint: "Studio overview",
            icon: "dashboard" as const,
            action: () => navigate("/dashboard"),
            keywords: ["metrics", "home"],
          },
          {
            label: "New Story",
            hint: "Open editor",
            icon: "plus" as const,
            action: () => navigate("/posts/new"),
            keywords: ["write", "create", "compose"],
          },
          {
            label: "All Stories",
            hint: "Manage posts",
            icon: "posts" as const,
            action: () => navigate("/posts"),
            keywords: ["drafts", "published"],
          },
          {
            label: "Media Library",
            hint: "Images & assets",
            icon: "media" as const,
            action: () => navigate("/media"),
            keywords: ["upload", "photos"],
          },
          {
            label: "Settings",
            hint: "Profile & appearance",
            icon: "settings" as const,
            action: () => navigate("/settings"),
            keywords: ["account", "password", "theme"],
          },
        ]
      : [
          {
            label: "Sign in",
            hint: "Author workspace",
            icon: "lock" as const,
            action: () => navigate("/login"),
          },
          {
            label: "Create account",
            hint: "Start writing",
            icon: "user" as const,
            action: () => navigate("/signup"),
          },
        ]),
  ];

  const preferenceItems: CommandItemConfig[] = [
    {
      label:
        resolvedTheme === "dark"
          ? "Switch to Light Paper theme"
          : "Switch to Dark Charcoal theme",
      hint: "Appearance",
      icon: resolvedTheme === "dark" ? "sun" : "moon",
      action: () => toggleTheme(),
      keywords: ["dark mode", "light mode", "color"],
    },
  ];

  return (
    <RadixDialog.Root open={open} onOpenChange={setOpen}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="fixed inset-0 z-[var(--z-modal)] bg-black/45 backdrop-blur-[3px] animate-[fade-in_140ms_ease-out]" />
        <RadixDialog.Content className="fixed left-1/2 top-4 z-[calc(var(--z-modal)+1)] flex max-h-[calc(100dvh-2rem)] w-[min(92vw,560px)] -translate-x-1/2 flex-col overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] shadow-[var(--shadow-lg)] animate-[fadeIn_150ms_ease-out] focus:outline-none sm:top-[16%] sm:max-h-[min(80dvh,460px)]">
          <RadixDialog.Title className="sr-only">
            Command palette
          </RadixDialog.Title>
          <RadixDialog.Description className="sr-only">
            Jump to pages, create stories, or switch appearance settings.
          </RadixDialog.Description>

          <Command className="flex min-h-0 flex-1 flex-col">
            <div className="flex shrink-0 items-center gap-3 border-b border-[var(--color-outline-variant)] px-4 py-3">
              <Icon
                name="search"
                size={16}
                className="shrink-0 text-[var(--color-on-surface-variant)]"
              />
              <Command.Input
                autoFocus
                placeholder="Jump to a page, action, or theme..."
                className="min-w-0 flex-1 border-0 bg-transparent font-body text-[13px] text-[var(--color-on-surface)] outline-none placeholder:text-[var(--color-outline)]"
              />
              <kbd className="hidden rounded border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--color-on-surface-variant)] sm:inline-block">
                ESC
              </kbd>
            </div>

            <Command.List className="min-h-0 flex-1 overflow-y-auto p-2">
              <Command.Empty className="px-4 py-10 text-center font-body text-[12px] text-[var(--color-on-surface-variant)]">
                No matching destinations.
              </Command.Empty>

              <Command.Group
                heading="Navigate"
                className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-body [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.12em] [&_[cmdk-group-heading]]:text-[var(--color-on-surface-variant)]"
              >
                {navigationItems.map((item) => (
                  <Command.Item
                    key={item.label}
                    value={`${item.label} ${item.keywords?.join(" ") ?? ""}`}
                    onSelect={() => runAndClose(item.action)}
                    className="flex cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-sm)] px-3 py-2.5 font-body text-[13px] text-[var(--color-on-surface)] aria-selected:bg-[var(--color-surface-container-low)] aria-selected:text-[var(--color-primary)]"
                  >
                    <span className="flex min-w-0 flex-1 items-center gap-2.5">
                      <Icon name={item.icon} size={15} className="shrink-0" />
                      <span className="truncate font-medium">{item.label}</span>
                    </span>
                    {item.hint && (
                      <span className="shrink-0 whitespace-nowrap font-mono text-[10px] text-[var(--color-on-surface-variant)]">
                        {item.hint}
                      </span>
                    )}
                  </Command.Item>
                ))}
              </Command.Group>

              <Command.Separator className="my-1.5 h-px bg-[var(--color-outline-variant)]" />

              <Command.Group
                heading="Preferences"
                className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-body [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.12em] [&_[cmdk-group-heading]]:text-[var(--color-on-surface-variant)]"
              >
                {preferenceItems.map((item) => (
                  <Command.Item
                    key={item.label}
                    value={`${item.label} ${item.keywords?.join(" ") ?? ""}`}
                    onSelect={() => runAndClose(item.action)}
                    className="flex cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-sm)] px-3 py-2.5 font-body text-[13px] text-[var(--color-on-surface)] aria-selected:bg-[var(--color-surface-container-low)] aria-selected:text-[var(--color-primary)]"
                  >
                    <span className="flex min-w-0 flex-1 items-center gap-2.5">
                      <Icon name={item.icon} size={15} className="shrink-0" />
                      <span className="truncate font-medium">{item.label}</span>
                    </span>
                    {item.hint && (
                      <span className="shrink-0 whitespace-nowrap font-mono text-[10px] text-[var(--color-on-surface-variant)]">
                        {item.hint}
                      </span>
                    )}
                  </Command.Item>
                ))}
              </Command.Group>
            </Command.List>
          </Command>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}

export default CommandPalette;
