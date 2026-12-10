import * as RadixDialog from "@radix-ui/react-dialog";
import type { ReactNode } from "react";
import { Icon } from "./Icon/Icon";
import { cn } from "../../lib/cn";

export const DialogTitle = RadixDialog.Title;
export const DialogDescription = RadixDialog.Description;

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  children: ReactNode;
  contentClassName?: string;
  hideCloseButton?: boolean;
}

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  contentClassName,
  hideCloseButton = false,
}: DialogProps) {
  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay
          className={cn(
            "fixed inset-0 z-[var(--z-modal)] bg-black/45 backdrop-blur-[3px]",
            "animate-[fade-in_150ms_ease-out]",
          )}
        />
        <RadixDialog.Content
          aria-describedby={description ? undefined : undefined}
          className={cn(
            "fixed left-1/2 top-1/2 z-[calc(var(--z-modal)+1)] flex max-h-[90dvh] w-[94vw] max-w-[540px] -translate-x-1/2 -translate-y-1/2 flex-col",
            "overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] shadow-[var(--shadow-lg)]",
            "animate-[fadeIn_160ms_ease-out] focus:outline-none",
            contentClassName,
          )}
        >
          {(title || !hideCloseButton) && (
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[var(--color-outline-variant)] px-4 py-3.5 sm:px-6 sm:py-4">
              <div className="min-w-0 flex-1">
                {title && (
                  <RadixDialog.Title className="break-words font-display text-[20px] leading-tight tracking-[-0.02em] text-[var(--color-on-surface)] sm:text-[22px]">
                    {title}
                  </RadixDialog.Title>
                )}
                {description && (
                  <RadixDialog.Description className="mt-1 break-words font-body text-[12px] text-[var(--color-on-surface-variant)]">
                    {description}
                  </RadixDialog.Description>
                )}
              </div>

              {!hideCloseButton && (
                <RadixDialog.Close
                  aria-label="Close dialog"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--color-on-surface-variant)] transition-colors hover:bg-[var(--color-surface-container-low)] hover:text-[var(--color-on-surface)] sm:h-9 sm:w-9"
                >
                  <Icon name="x" size={16} />
                </RadixDialog.Close>
              )}
            </div>
          )}

          {children}
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}

export default Dialog;
