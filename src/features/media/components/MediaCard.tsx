import { useState } from "react";
import { toast } from "react-toastify";
import { Icon } from "../../../components/ui/Icon/Icon";
import { formatDate, formatFileSize } from "../../../utils/format";
import type { MediaAsset } from "../../../types/media";

interface MediaCardProps {
  media: MediaAsset;
  onPreview?: (media: MediaAsset) => void;
}

function getFileExtension(fileName: string) {
  const extension = fileName.split(".").pop();
  return extension ? extension.toUpperCase() : "FILE";
}

export function MediaCard({ media, onPreview }: MediaCardProps) {
  const [copied, setCopied] = useState(false);
  const [imageError, setImageError] = useState(false);
  const isImage = media.mimeType.startsWith("image/");

  async function handleCopyUrl(event: React.MouseEvent) {
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(media.url);
      setCopied(true);
      toast.success("Asset URL copied to clipboard.");
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Unable to copy asset URL.");
    }
  }

  return (
    <article className="group overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)] transition-[transform,box-shadow,border-color] duration-[var(--motion-normal)] hover:-translate-y-0.5 hover:border-[var(--color-outline)] hover:shadow-[var(--shadow-md)]">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--color-surface-container-low)]">
        <button
          type="button"
          onClick={() => onPreview?.(media)}
          aria-label={`Preview ${media.fileName}`}
          className="block h-full w-full text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--color-primary)]"
        >
          {isImage && !imageError ? (
            <img
              src={media.url}
              alt={media.fileName}
              loading="lazy"
              decoding="async"
              onError={() => setImageError(true)}
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-surface)] text-[var(--color-primary)] shadow-[var(--shadow-xs)]">
                <Icon
                  name={isImage ? "image" : "file-text"}
                  size={22}
                  strokeWidth={1.7}
                />
              </div>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--color-on-surface-variant)]">
                {getFileExtension(media.fileName)}
              </span>
            </div>
          )}
        </button>

        <span className="pointer-events-none absolute left-3 top-3 max-w-[calc(100%-6rem)] truncate rounded-full border border-white/20 bg-black/55 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-white backdrop-blur-sm">
          {isImage ? "Image" : getFileExtension(media.fileName)}
        </span>

        {/* Quick-Action Bar (visible on touch, hover-reveal on desktop) */}
        <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5 opacity-100 transition-opacity duration-[var(--motion-fast)] lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100">
          <button
            type="button"
            onClick={(e) => void handleCopyUrl(e)}
            aria-label="Copy asset URL"
            title="Copy URL"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white backdrop-blur-sm transition-colors hover:bg-[var(--color-primary)] focus-visible:outline-2 focus-visible:outline-white"
          >
            <Icon name={copied ? "check" : "copy"} size={13} />
          </button>
          <button
            type="button"
            onClick={() => onPreview?.(media)}
            aria-label={`Inspect ${media.fileName}`}
            title="Inspect"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white backdrop-blur-sm transition-colors hover:bg-[var(--color-primary)] focus-visible:outline-2 focus-visible:outline-white"
          >
            <Icon name="eye" size={13} />
          </button>
        </div>
      </div>

      <div className="space-y-3 p-4">
        <div className="min-w-0">
          <h3
            className="truncate font-body text-[13px] font-semibold text-[var(--color-on-surface)]"
            title={media.fileName}
          >
            {media.fileName}
          </h3>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[10px] text-[var(--color-on-surface-variant)]">
            <span>{formatFileSize(media.size)}</span>
            <span aria-hidden="true">·</span>
            <span>{formatDate(media.createdAt)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[var(--color-outline-variant)] pt-3">
          <span className="min-w-0 truncate font-mono text-[10px] text-[var(--color-on-surface-variant)]">
            {media.usageCount === 0
              ? "Unused"
              : `${media.usageCount} ${media.usageCount === 1 ? "use" : "uses"}`}
          </span>

          <button
            type="button"
            onClick={() => onPreview?.(media)}
            className="shrink-0 font-body text-[11px] font-semibold text-[var(--color-primary)] hover:underline"
          >
            Inspect →
          </button>
        </div>
      </div>
    </article>
  );
}

export default MediaCard;
