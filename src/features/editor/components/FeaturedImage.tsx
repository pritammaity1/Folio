import { useState, type ChangeEvent, type DragEvent } from "react";
import Button from "../../../components/ui/Button";
import Dialog from "../../../components/ui/Dialog";
import { Icon } from "../../../components/ui/Icon/Icon";
import { getMediaAssets } from "../../media/services/mediaServices";
import type { MediaAsset } from "../../../types/media";
import { cn } from "../../../lib/cn";

interface FeaturedImageProps {
  imageUrl: string | null;
  uploading: boolean;
  disabled?: boolean;
  onSelect: (file: File) => void;
  onSelectExisting?: (mediaId: string, url: string) => void;
  onRemove: () => void;
}

function FeaturedImage({
  imageUrl,
  uploading,
  disabled = false,
  onSelect,
  onSelectExisting,
  onRemove,
}: FeaturedImageProps) {
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryAssets, setLibraryAssets] = useState<MediaAsset[]>([]);
  const [loadingAssets, setLoadingAssets] = useState(false);
  const [libraryError, setLibraryError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) onSelect(file);
    event.target.value = "";
  }

  function handleDragOver(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    if (disabled || uploading) return;
    setIsDragging(true);
  }

  function handleDragLeave() {
    setIsDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (disabled || uploading) return;
    const file = event.dataTransfer.files?.[0];
    if (file) onSelect(file);
  }

  async function openMediaPicker() {
    setLibraryOpen(true);
    setLoadingAssets(true);
    setLibraryError(null);
    try {
      const assets = await getMediaAssets();
      setLibraryAssets(assets.filter((a) => a.mimeType.startsWith("image/")));
    } catch {
      setLibraryAssets([]);
      setLibraryError("Unable to load images from your Media Library.");
    } finally {
      setLoadingAssets(false);
    }
  }

  const pickerModal = (
    <Dialog
      open={libraryOpen}
      onOpenChange={setLibraryOpen}
      title="Choose cover image"
      description="Select an existing image from your Media Library."
      contentClassName="max-w-[640px]"
    >
      <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
        {loadingAssets ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="aspect-[4/3] animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-surface-container-low)]"
              />
            ))}
          </div>
        ) : libraryError ? (
          <div className="space-y-3 rounded-[var(--radius-sm)] border border-[var(--color-error)]/30 bg-[color-mix(in_srgb,var(--color-error)_6%,var(--color-surface))] px-4 py-6 text-center">
            <p className="font-body text-[12px] text-[var(--color-on-surface)]">
              {libraryError}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void openMediaPicker()}
            >
              <Icon name="rotate-ccw" size={13} />
              <span>Retry</span>
            </Button>
          </div>
        ) : libraryAssets.length === 0 ? (
          <p className="rounded-[var(--radius-sm)] border border-dashed border-[var(--color-outline-variant)] px-4 py-8 text-center font-body text-[12px] text-[var(--color-on-surface-variant)]">
            No images found in your Media Library yet.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {libraryAssets.map((asset) => (
              <button
                key={asset.id}
                type="button"
                onClick={() => {
                  onSelectExisting?.(asset.id, asset.url);
                  setLibraryOpen(false);
                }}
                className="group overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] text-left transition-colors hover:border-[var(--color-primary)]"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={asset.url}
                    alt={asset.fileName}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <p className="truncate px-2 py-1.5 font-body text-[10px] font-medium text-[var(--color-on-surface)]">
                  {asset.fileName}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>
    </Dialog>
  );

  if (imageUrl) {
    return (
      <section>
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--color-on-surface)]">
              Cover Image
            </p>
            <p className="mt-1 font-body text-[11px] text-[var(--color-on-surface-variant)]">
              Introduces the story across the Journal and previews.
            </p>
          </div>
          <span className="hidden font-mono text-[10px] text-[var(--color-on-surface-variant)] sm:inline">
            Landscape · 16:9
          </span>
        </div>

        <div className="group relative mt-4 overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)]">
          <img
            src={imageUrl}
            alt="Story cover"
            className="mx-auto block h-auto max-h-[380px] w-auto max-w-full transition-transform duration-500 ease-[var(--ease-standard)] group-hover:scale-[1.01]"
          />

          {uploading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/65 text-white backdrop-blur-[2px]">
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              <span className="font-mono text-[11px] uppercase tracking-[0.12em]">
                Uploading cover...
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 bg-black/75 px-4 py-3 backdrop-blur-md sm:absolute sm:inset-x-0 sm:bottom-0 sm:bg-black/60 sm:opacity-0 sm:transition-opacity sm:duration-[var(--motion-fast)] sm:group-hover:opacity-100 sm:focus-within:opacity-100">
            <p className="font-body text-[11px] font-semibold text-white">
              {uploading ? "Updating cover..." : "Cover ready"}
            </p>

            <div className="flex flex-wrap items-center gap-2">
              {onSelectExisting && (
                <button
                  type="button"
                  onClick={() => void openMediaPicker()}
                  disabled={disabled || uploading}
                  className="inline-flex min-h-[32px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-white/25 bg-black/30 px-2.5 py-1.5 font-body text-[10px] font-semibold text-white hover:bg-black/50 focus-visible:outline-2 focus-visible:outline-white"
                >
                  <Icon name="media" size={12} />
                  <span>Library</span>
                </button>
              )}

              <label className="relative inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] bg-white/95 px-2.5 py-1.5 font-body text-[10px] font-semibold text-[#181614] hover:opacity-90 focus-within:ring-2 focus-within:ring-[var(--color-primary)]">
                <Icon name="upload" size={12} />
                <span>Replace</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  className="sr-only"
                  disabled={disabled || uploading}
                  onChange={handleFileChange}
                />
              </label>

              <button
                type="button"
                onClick={onRemove}
                disabled={disabled || uploading}
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-white/25 bg-black/30 px-2.5 py-1.5 font-body text-[10px] font-semibold text-white hover:bg-red-600/80 focus-visible:outline-2 focus-visible:outline-white"
              >
                <Icon name="x" size={12} />
                <span>Remove</span>
              </button>
            </div>
          </div>
        </div>

        {pickerModal}
      </section>
    );
  }

  return (
    <section>
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end sm:gap-4">
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--color-on-surface)]">
            Cover Image
          </p>
          <p className="mt-1 font-body text-[11px] text-[var(--color-on-surface-variant)]">
            Upload a new landscape image or pick one from your Media Library.
          </p>
        </div>

        {onSelectExisting && (
          <Button
            variant="outline"
            size="sm"
            disabled={disabled || uploading}
            onClick={() => void openMediaPicker()}
            className="shrink-0"
          >
            <Icon name="media" size={13} />
            <span>From Library</span>
          </Button>
        )}
      </div>

      <label
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "group relative mt-4 flex min-h-[170px] cursor-pointer flex-col items-center justify-center rounded-[var(--radius-md)] border border-dashed px-4 py-7 text-center transition-[background-color,border-color] duration-[var(--motion-fast)] focus-within:border-[var(--color-primary)] focus-within:ring-2 focus-within:ring-[var(--color-primary)]/30 sm:min-h-[220px] sm:px-6 sm:py-10",
          isDragging
            ? "border-[var(--color-primary)] bg-[color-mix(in_srgb,var(--color-primary)_8%,var(--color-surface))]"
            : "border-[var(--color-outline)] bg-[var(--color-background)] hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-container-low)]",
          disabled ? "pointer-events-none opacity-55" : "",
        )}
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--color-outline-variant)] bg-[var(--color-surface)] text-[var(--color-primary)] shadow-[var(--shadow-xs)] transition-transform group-hover:-translate-y-0.5">
          <Icon name="image" size={19} strokeWidth={1.7} />
        </span>

        <p className="mt-4 font-display text-[21px] font-semibold tracking-[-0.02em] text-[var(--color-on-surface)]">
          {uploading
            ? "Uploading cover..."
            : isDragging
              ? "Drop cover image here"
              : "Add a cover image"}
        </p>

        <p className="mt-1.5 font-mono text-[10px] text-[var(--color-on-surface-variant)]">
          PNG, JPG, or WebP · up to 8MB · click or drop
        </p>

        <input
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/webp"
          className="sr-only"
          disabled={disabled || uploading}
          onChange={handleFileChange}
        />
      </label>

      {pickerModal}
    </section>
  );
}

export default FeaturedImage;
