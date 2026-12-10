import { useState } from "react";
import { toast } from "react-toastify";
import Dialog, {
  DialogDescription,
  DialogTitle,
} from "../../../components/ui/Dialog";
import Button from "../../../components/ui/Button";
import { Icon } from "../../../components/ui/Icon/Icon";
import { formatDate, formatFileSize } from "../../../utils/format";
import type { MediaAsset } from "../../../types/media";

interface MediaPreviewProps {
  media: MediaAsset | null;
  onClose: () => void;
  onDelete?: (media: MediaAsset) => void;
  deleting?: boolean;
}

function formatMimeType(mimeType: string) {
  return mimeType
    .replace("/", " / ")
    .split(" ")
    .map((part) => (part ? part.charAt(0).toUpperCase() + part.slice(1) : part))
    .join(" ");
}

export function MediaPreview({
  media,
  onClose,
  onDelete,
  deleting = false,
}: MediaPreviewProps) {
  const [copied, setCopied] = useState(false);
  const [failedMediaId, setFailedMediaId] = useState<string | null>(null);

  if (!media) {
    return null;
  }

  const isImage = media.mimeType.startsWith("image/");
  const imageFailed = failedMediaId === media.id;
  const isUsed = media.usageCount > 0;

  async function handleCopyUrl() {
    if (!media?.url) return;
    try {
      await navigator.clipboard.writeText(media.url);
      setCopied(true);
      toast.success("Asset URL copied to clipboard.");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Unable to copy asset URL.");
    }
  }

  return (
    <Dialog
      open={Boolean(media)}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !deleting) {
          onClose();
        }
      }}
      hideCloseButton
      contentClassName="w-[min(95vw,960px)] max-w-[960px]"
    >
      <DialogTitle className="sr-only">{media.fileName}</DialogTitle>
      <DialogDescription className="sr-only">
        Media preview, metadata, and asset actions for {media.fileName}.
      </DialogDescription>

      <div className="relative flex max-h-[88dvh] flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
        <button
          type="button"
          onClick={onClose}
          disabled={deleting}
          aria-label="Close preview"
          className="fixed right-5 top-5 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-outline-variant)] bg-[var(--color-surface)]/95 text-[var(--color-on-surface)] shadow-[var(--shadow-sm)] backdrop-blur-sm transition-colors hover:bg-[var(--color-surface)] disabled:opacity-50 lg:absolute lg:right-4 lg:top-4"
        >
          <Icon name="x" size={16} />
        </button>

        <section className="relative flex min-h-[200px] shrink-0 items-center justify-center bg-[var(--color-surface-container-low)] p-4 sm:min-h-[260px] sm:p-6 lg:min-h-[540px] lg:flex-1">
          {isImage && !imageFailed ? (
            <img
              src={media.url}
              alt={media.fileName}
              onError={() => setFailedMediaId(media.id)}
              className="max-h-[38dvh] max-w-full rounded-[var(--radius-sm)] object-contain sm:max-h-[45dvh] lg:max-h-[500px]"
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-surface)] text-[var(--color-primary)] shadow-[var(--shadow-sm)]">
                <Icon
                  name={isImage ? "image" : "file-text"}
                  size={32}
                  strokeWidth={1.6}
                />
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--color-on-surface-variant)]">
                {imageFailed
                  ? "Preview unavailable"
                  : formatMimeType(media.mimeType)}
              </span>
            </div>
          )}
        </section>

        <aside className="flex min-h-0 w-full flex-col border-t border-[var(--color-outline-variant)] bg-[var(--color-surface)] lg:w-[340px] lg:shrink-0 lg:border-l lg:border-t-0">
          <div className="p-5 sm:p-6 lg:flex-1 lg:overflow-y-auto">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">
              Media Asset
            </p>
            <h2 className="mt-2 break-words [overflow-wrap:anywhere] font-display text-[22px] leading-[1.15] tracking-[-0.02em] text-[var(--color-on-surface)] sm:text-[24px]">
              {media.fileName}
            </h2>

            <div className="mt-6 divide-y divide-[var(--color-outline-variant)] border-y border-[var(--color-outline-variant)]">
              <div className="flex items-center justify-between gap-4 py-3.5">
                <span className="shrink-0 font-body text-[12px] text-[var(--color-on-surface-variant)]">
                  Type
                </span>
                <span className="min-w-0 break-all text-right font-mono text-[11px] font-semibold text-[var(--color-on-surface)]">
                  {formatMimeType(media.mimeType)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 py-3.5">
                <span className="shrink-0 font-body text-[12px] text-[var(--color-on-surface-variant)]">
                  Size
                </span>
                <span className="min-w-0 text-right font-mono text-[11px] font-semibold text-[var(--color-on-surface)]">
                  {formatFileSize(media.size)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 py-3.5">
                <span className="shrink-0 font-body text-[12px] text-[var(--color-on-surface-variant)]">
                  Uploaded
                </span>
                <span className="min-w-0 text-right font-mono text-[11px] font-semibold text-[var(--color-on-surface)]">
                  {formatDate(media.createdAt)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 py-3.5">
                <span className="shrink-0 font-body text-[12px] text-[var(--color-on-surface-variant)]">
                  Usage
                </span>
                <span className="rounded-full bg-[var(--color-surface-container-low)] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--color-primary)]">
                  {isUsed
                    ? `${media.usageCount} ${media.usageCount === 1 ? "reference" : "references"}`
                    : "Unused"}
                </span>
              </div>
            </div>

            <div className="mt-5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => void handleCopyUrl()}
                className="w-full"
              >
                <Icon name={copied ? "check" : "copy"} size={14} />
                <span>{copied ? "Copied asset URL" : "Copy asset URL"}</span>
              </Button>
            </div>
          </div>

          <div className="border-t border-[var(--color-outline-variant)] p-5">
            {isUsed ? (
              <p className="font-body text-[11px] leading-5 text-[var(--color-on-surface-variant)]">
                Protected: currently referenced by {media.usageCount}{" "}
                {media.usageCount === 1 ? "story" : "stories"}.
              </p>
            ) : (
              <Button
                variant="danger"
                loading={deleting}
                disabled={deleting || media.status === "deleting"}
                onClick={() => onDelete?.(media)}
                className="w-full"
              >
                <Icon name="trash" size={14} />
                <span>
                  {deleting ? "Deleting asset..." : "Delete unused asset"}
                </span>
              </Button>
            )}
          </div>
        </aside>
      </div>
    </Dialog>
  );
}

export default MediaPreview;
