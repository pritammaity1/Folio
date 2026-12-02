import { useCallback, useEffect, useMemo, useState } from "react";
import ConfirmDialog from "../../../components/feedback/ConfirmDialog";
import Toast, { type ToastVariant } from "../../../components/feedback/Toast";
import Button from "../../../components/ui/Button";
import Card from "../../../components/ui/Card";
import EmptyState from "../../../components/ui/EmptyState";
import { Icon } from "../../../components/ui/Icon/Icon";
import PageHeader from "../../../components/ui/PageHeader";
import Skeleton from "../../../components/ui/Skeleton";
import { SlidingCounter } from "../../../components/motion/EditorialMotion";
import {
  MediaFilter,
  type MediaFilterType,
  type MediaSortOption,
} from "../../../features/media/components/MediaFilter";
import { MediaGrid } from "../../../features/media/components/MediaGrid";
import { MediaPreview } from "../../../features/media/components/MediaPreview";
import { MediaUploader } from "../../../features/media/components/MediaUploader";
import { getMediaAssets } from "../../../features/media/services/mediaServices";
import { deleteMedia } from "../../../services/api/media";
import type { MediaAsset } from "../../../types/media";

function MediaLibrary() {
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [search, setSearch] = useState("");
  const [type, setType] = useState<MediaFilterType>("images");
  const [sort, setSort] = useState<MediaSortOption>("newest");

  const [selectedMedia, setSelectedMedia] = useState<MediaAsset | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaAsset | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isUploaderOpen, setIsUploaderOpen] = useState(false);

  const [toast, setToast] = useState<{
    open: boolean;
    message: string;
    variant: ToastVariant;
  }>({
    open: false,
    message: "",
    variant: "success",
  });

  const refreshMedia = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const assets = await getMediaAssets();
      setMedia(assets);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load the media library.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchInitial() {
      try {
        const assets = await getMediaAssets();
        if (active) {
          setMedia(assets);
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load the media library.",
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void fetchInitial();
    return () => {
      active = false;
    };
  }, []);

  const filteredMedia = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    const filtered = media.filter((asset) => {
      const matchesSearch =
        normalizedSearch.length === 0 ||
        asset.fileName.toLowerCase().includes(normalizedSearch);
      const matchesType = type === "all" || asset.mimeType.startsWith("image/");
      return matchesSearch && matchesType;
    });

    return [...filtered].sort((first, second) => {
      if (sort === "name") {
        return first.fileName.localeCompare(second.fileName);
      }

      const firstTime = first.createdAt.toMillis();
      const secondTime = second.createdAt.toMillis();
      return sort === "newest"
        ? secondTime - firstTime
        : firstTime - secondTime;
    });
  }, [media, search, type, sort]);

  const imageCount = useMemo(
    () => media.filter((asset) => asset.mimeType.startsWith("image/")).length,
    [media],
  );

  const unusedCount = useMemo(
    () => media.filter((asset) => asset.usageCount === 0).length,
    [media],
  );

  const showToast = useCallback(
    (message: string, variant: ToastVariant = "success") => {
      setToast({ open: true, message, variant });
    },
    [],
  );

  const closeToast = useCallback(() => {
    setToast((current) => ({ ...current, open: false }));
  }, []);

  const handleUploaded = useCallback(async () => {
    setIsUploaderOpen(false);
    await refreshMedia();
    showToast("Media asset uploaded successfully.", "success");
  }, [refreshMedia, showToast]);

  const handleDelete = useCallback(async () => {
    if (!deleteTarget) return;

    setError(null);
    setIsDeleting(true);

    try {
      await deleteMedia(deleteTarget.id);
      setMedia((current) =>
        current.filter((item) => item.id !== deleteTarget.id),
      );
      setSelectedMedia((current) =>
        current?.id === deleteTarget.id ? null : current,
      );
      setDeleteTarget(null);
      showToast("Media asset deleted successfully.", "success");
    } catch (deleteError) {
      const message =
        deleteError instanceof Error
          ? deleteError.message
          : "Unable to delete the media asset.";
      setError(message);
      setDeleteTarget(null);
      showToast(message, "error");
    } finally {
      setIsDeleting(false);
    }
  }, [deleteTarget, showToast]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-full max-w-64" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="aspect-[4/3] w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Editorial Asset Room"
        title="Media Library"
        description="A quiet contact sheet for the photography and cover art behind your stories."
        actions={
          <Button
            variant={isUploaderOpen ? "outline" : "primary"}
            onClick={() => setIsUploaderOpen((current) => !current)}
          >
            <Icon name={isUploaderOpen ? "x" : "plus"} size={15} />
            <span>{isUploaderOpen ? "Close uploader" : "Upload image"}</span>
          </Button>
        }
        meta={
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            <Card className="col-span-2 p-4 sm:col-span-1">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--color-on-surface-variant)]">
                Total assets
              </p>
              <p className="mt-2 font-display text-[28px] leading-none text-[var(--color-on-surface)] sm:text-[30px]">
                <SlidingCounter value={media.length} />
              </p>
            </Card>
            <Card className="p-4">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--color-on-surface-variant)]">
                Images
              </p>
              <p className="mt-2 font-display text-[28px] leading-none text-[var(--color-on-surface)] sm:text-[30px]">
                <SlidingCounter value={imageCount} />
              </p>
            </Card>
            <Card className="p-4">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--color-on-surface-variant)]">
                Unused
              </p>
              <p className="mt-2 font-display text-[28px] leading-none text-[var(--color-on-surface)] sm:text-[30px]">
                <SlidingCounter value={unusedCount} />
              </p>
            </Card>
          </div>
        }
      />

      {isUploaderOpen && <MediaUploader onUploaded={handleUploaded} />}

      {error && (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-3 rounded-[var(--radius-md)] border border-[color-mix(in_srgb,var(--color-error)_30%,transparent)] bg-[var(--color-surface)] p-4 sm:flex-row sm:items-center sm:gap-4"
        >
          <div className="flex min-w-0 items-start gap-3">
            <Icon
              name="triangle-alert"
              size={18}
              className="mt-0.5 shrink-0 text-[var(--color-error)]"
            />
            <div className="min-w-0">
              <p className="font-body text-[13px] font-semibold text-[var(--color-error)]">
                Unable to load media
              </p>
              <p className="mt-0.5 break-words font-body text-[12px] text-[var(--color-on-surface-variant)]">
                {error}
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => void refreshMedia()}
            className="shrink-0"
          >
            Try again
          </Button>
        </div>
      )}

      <MediaFilter
        search={search}
        type={type}
        sort={sort}
        onSearchChange={setSearch}
        onTypeChange={setType}
        onSortChange={setSort}
      />

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--color-on-surface-variant)]">
            {filteredMedia.length}{" "}
            {filteredMedia.length === 1 ? "asset" : "assets"} shown
          </p>

          {(search.trim() || type !== "images") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setType("images");
              }}
              className="font-body text-[11px] font-semibold text-[var(--color-primary)] hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>

        {filteredMedia.length === 0 &&
        media.length > 0 &&
        (search.trim() || type !== "images") ? (
          <EmptyState
            icon="search"
            title="Nothing matched your search"
            description="Try a different filename or clear the active filters."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setType("images");
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <MediaGrid
            media={filteredMedia}
            onPreview={(asset) => {
              setError(null);
              setSelectedMedia(asset);
            }}
          />
        )}
      </div>

      <MediaPreview
        media={selectedMedia}
        onClose={() => {
          if (!isDeleting) setSelectedMedia(null);
        }}
        onDelete={(asset) => setDeleteTarget(asset)}
        deleting={isDeleting}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete media asset"
        description="Are you sure you want to permanently delete this media asset?"
        itemName={deleteTarget?.fileName}
        confirmLabel="Delete asset"
        cancelLabel="Cancel"
        loading={isDeleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => {
          if (!isDeleting) setDeleteTarget(null);
        }}
      />

      <Toast
        open={toast.open}
        message={toast.message}
        variant={toast.variant}
        onClose={closeToast}
      />
    </div>
  );
}

export default MediaLibrary;
