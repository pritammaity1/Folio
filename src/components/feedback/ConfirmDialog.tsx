import Dialog, { DialogDescription, DialogTitle } from "../ui/Dialog";
import Button from "../ui/Button";
import { Icon } from "../ui/Icon/Icon";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  itemName?: string;
  notice?: string;
  confirmLabel?: string;
  loadingLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  variant?: "danger" | "primary";
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  itemName,
  notice = "This action permanently removes the item and cannot be undone.",
  confirmLabel = "Confirm",
  loadingLabel,
  cancelLabel = "Cancel",
  loading = false,
  variant = "danger",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const resolvedLoadingLabel =
    loadingLabel ??
    (confirmLabel.toLowerCase().includes("delete")
      ? "Deleting..."
      : "Processing...");
  const isDanger = variant === "danger";

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !loading) {
          onCancel();
        }
      }}
      hideCloseButton
      contentClassName="max-w-[460px]"
    >
      <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="flex items-start justify-between gap-3 sm:gap-4">
          <div className="flex min-w-0 flex-1 items-start gap-3 sm:gap-4">
            <div
              className={
                isDanger
                  ? "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--color-error)_12%,transparent)] text-[var(--color-error)]"
                  : "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--color-primary)_12%,transparent)] text-[var(--color-primary)]"
              }
            >
              <Icon name="triangle-alert" size={19} strokeWidth={1.9} />
            </div>

            <div className="min-w-0 flex-1">
              <DialogTitle className="break-words font-display text-[20px] leading-[1.15] tracking-[-0.02em] text-[var(--color-on-surface)] sm:text-[24px]">
                {title}
              </DialogTitle>

              <DialogDescription className="mt-2 break-words font-body text-[13px] leading-5 text-[var(--color-on-surface-variant)]">
                {description}
              </DialogDescription>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            aria-label="Close dialog"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--color-on-surface-variant)] transition-colors hover:bg-[var(--color-surface-container-low)] hover:text-[var(--color-on-surface)] disabled:opacity-40 sm:h-9 sm:w-9"
          >
            <Icon name="x" size={16} strokeWidth={1.9} />
          </button>
        </div>

        {itemName && (
          <div className="mt-5 rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] px-4 py-3">
            <p
              className="truncate font-body text-[12px] font-semibold text-[var(--color-on-surface)]"
              title={itemName}
            >
              {itemName}
            </p>
          </div>
        )}

        {notice && (
          <div className="mt-4 rounded-[var(--radius-sm)] border border-[color-mix(in_srgb,var(--color-error)_28%,transparent)] bg-[color-mix(in_srgb,var(--color-error)_8%,transparent)] px-4 py-3">
            <p className="font-body text-[11px] leading-5 text-[var(--color-error)]">
              {notice}
            </p>
          </div>
        )}
      </div>

      <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] p-4 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onCancel} disabled={loading}>
          {cancelLabel}
        </Button>

        <Button
          variant={isDanger ? "danger" : "primary"}
          loading={loading}
          onClick={onConfirm}
          className={
            isDanger
              ? "min-w-[118px] border-[var(--color-error)] bg-[var(--color-error)] text-[var(--color-on-error)] hover:opacity-90"
              : "min-w-[118px]"
          }
        >
          {loading ? resolvedLoadingLabel : confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}

export default ConfirmDialog;
