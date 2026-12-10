import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { toast } from "react-toastify";

import ConfirmDialog from "../../../components/feedback/ConfirmDialog";
import Button from "../../../components/ui/Button";
import EmptyState from "../../../components/ui/EmptyState";
import { Icon } from "../../../components/ui/Icon/Icon";
import PageHeader from "../../../components/ui/PageHeader";
import Skeleton from "../../../components/ui/Skeleton";
import { getMediaByIds } from "../../../services/firebase/media";
import { deletePost, getAllPosts } from "../../../services/firebase/posts";
import { auth } from "../../../services/firebase/auth";
import { getTimestampMillis } from "../../../utils/format";
import PostCard from "../../../features/posts/components/PostCard";
import PostFilter, {
  type PostSortOption,
  type PostStatusFilter,
  type PostViewMode,
} from "../../../features/posts/components/PostFilter";
import PostTable from "../../../features/posts/components/PostTable";
import type { Post } from "../../../types/post";

function Posts() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatus = searchParams.get("status");
  const resolvedInitialStatus: PostStatusFilter =
    initialStatus === "draft" ||
    initialStatus === "review" ||
    initialStatus === "published" ||
    initialStatus === "scheduled" ||
    initialStatus === "archived"
      ? initialStatus
      : "all";

  const [posts, setPosts] = useState<Post[]>([]);
  const [mediaUrls, setMediaUrls] = useState<Record<string, string>>({});

  const [searchQuery, setSearchQuery] = useState("");
  const [status, setStatus] = useState<PostStatusFilter>(resolvedInitialStatus);
  const [sortBy, setSortBy] = useState<PostSortOption>("newest");
  const [viewMode, setViewMode] = useState<PostViewMode>("list");

  const [deleteTarget, setDeleteTarget] = useState<Post | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadPosts(userId: string) {
      try {
        setLoading(true);
        setError(null);

        const allPosts = await getAllPosts(userId);
        if (!active) return;

        setPosts(allPosts);

        const coverMediaIds = [
          ...new Set(
            allPosts
              .map((post) => post.coverMediaId)
              .filter((mediaId): mediaId is string => Boolean(mediaId)),
          ),
        ];

        try {
          const mediaById = await getMediaByIds(coverMediaIds);
          if (!active) return;

          const nextMediaUrls: Record<string, string> = {};
          Object.values(mediaById).forEach((media) => {
            if (media.status === "active" && media.url) {
              nextMediaUrls[media.id] = media.url;
            }
          });
          setMediaUrls(nextMediaUrls);
        } catch (mediaError) {
          console.warn("Failed to resolve cover artwork for stories.", mediaError);
        }
      } catch (loadError) {
        console.error("Failed to load posts.", loadError);
        if (active) {
          setError(
            "We couldn't load your stories right now. Please try again.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        if (active) {
          setPosts([]);
          setLoading(false);
          setError("You need to be signed in to view your stories.");
        }
        return;
      }

      void loadPosts(user.uid);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [retryCount]);

  const filteredPosts = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();

    const nextPosts = posts.filter((post) => {
      const matchesStatus = status === "all" || post.status === status;
      if (!matchesStatus) return false;
      if (!normalizedSearch) return true;

      const searchableText = [
        post.title,
        post.excerpt,
        post.slug,
        post.tags.join(" "),
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedSearch);
    });

    return [...nextPosts].sort((first, second) => {
      if (sortBy === "title") {
        return first.title.localeCompare(second.title);
      }

      const firstTime = getTimestampMillis(first.updatedAt ?? first.createdAt);
      const secondTime = getTimestampMillis(second.updatedAt ?? second.createdAt);

      return sortBy === "newest"
        ? secondTime - firstTime
        : firstTime - secondTime;
    });
  }, [posts, searchQuery, status, sortBy]);

  const publishedCount = posts.filter((p) => p.status === "published").length;
  const draftCount = posts.filter((p) => p.status === "draft").length;
  const reviewCount = posts.filter((p) => p.status === "review").length;
  const scheduledCount = posts.filter((p) => p.status === "scheduled").length;
  const archivedCount = posts.filter((p) => p.status === "archived").length;

  const hasFilters =
    searchQuery.trim().length > 0 || status !== "all" || sortBy !== "newest";

  function handleStatusChange(nextStatus: PostStatusFilter) {
    setStatus(nextStatus);
    const nextParams = new URLSearchParams(searchParams);
    if (nextStatus === "all") {
      nextParams.delete("status");
    } else {
      nextParams.set("status", nextStatus);
    }
    setSearchParams(nextParams, { replace: true });
  }

  function clearFilters() {
    setSearchQuery("");
    setStatus("all");
    setSortBy("newest");
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("status");
    setSearchParams(nextParams, { replace: true });
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;

    try {
      setDeleting(true);
      await deletePost(deleteTarget.id);
      setPosts((current) =>
        current.filter((item) => item.id !== deleteTarget.id),
      );
      setDeleteTarget(null);
      toast.success("Story deleted successfully.");
    } catch (deleteError) {
      toast.error(
        deleteError instanceof Error
          ? deleteError.message
          : "Unable to delete story.",
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Content Repository"
        title="Stories"
        description="Write, organize, and ship stories across drafts, review, and live publication."
        actions={
          <Link to="/posts/new">
            <Button variant="primary">
              <Icon name="plus" size={15} />
              <span>New Story</span>
            </Button>
          </Link>
        }
      />

      <PostFilter
        searchQuery={searchQuery}
        status={status}
        sortBy={sortBy}
        viewMode={viewMode}
        counts={{
          all: posts.length,
          published: publishedCount,
          draft: draftCount,
          review: reviewCount,
          scheduled: scheduledCount,
          archived: archivedCount,
        }}
        onSearchChange={setSearchQuery}
        onStatusChange={handleStatusChange}
        onSortChange={setSortBy}
        onViewModeChange={setViewMode}
        onClear={clearFilters}
      />

      {loading ? (
        <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)]">
          <div className="divide-y divide-[var(--color-outline-variant)]">
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="flex items-center gap-3.5 px-3.5 py-3.5 sm:gap-4 sm:px-5 sm:py-4"
              >
                <Skeleton className="h-12 w-16 shrink-0 sm:h-14 sm:w-20" />
                <div className="min-w-0 flex-1 space-y-2.5">
                  <Skeleton className="h-4 w-2/5" />
                  <Skeleton className="h-3 w-1/4" />
                </div>
                <Skeleton className="hidden h-6 w-20 rounded-full sm:block" />
              </div>
            ))}
          </div>
        </div>
      ) : error ? (
        <EmptyState
          icon="triangle-alert"
          eyebrow="Unable to load"
          title="Your stories are temporarily unavailable."
          description={error}
          action={
            <Button
              variant="outline"
              onClick={() => setRetryCount((n) => n + 1)}
            >
              <Icon name="rotate-ccw" size={14} />
              <span>Try again</span>
            </Button>
          }
        />
      ) : filteredPosts.length === 0 ? (
        <EmptyState
          icon="file-text"
          eyebrow={hasFilters ? "No matches" : "Start writing"}
          title={
            hasFilters
              ? "Nothing matches your filters."
              : "Your publication starts here."
          }
          description={
            hasFilters
              ? "Try another search or clear the filters to see your full library."
              : "Create your first story and it will appear in your publication library."
          }
          action={
            hasFilters ? (
              <Button variant="outline" onClick={clearFilters}>
                <Icon name="rotate-ccw" size={14} />
                <span>Clear filters</span>
              </Button>
            ) : (
              <Link to="/posts/new">
                <Button variant="primary">
                  <Icon name="plus" size={14} />
                  <span>Create your first post</span>
                </Button>
              </Link>
            )
          }
        />
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--color-on-surface-variant)]">
              {filteredPosts.length}{" "}
              {filteredPosts.length === 1 ? "story" : "stories"} shown
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="font-body text-[11px] font-semibold text-[var(--color-primary)] hover:underline"
              >
                Reset view
              </button>
            )}
          </div>

          {viewMode === "list" ? (
            <PostTable
              posts={filteredPosts}
              mediaUrls={mediaUrls}
              onDelete={(post) => setDeleteTarget(post)}
            />
          ) : (
            <div className="grid gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  coverImageUrl={
                    post.coverMediaId ? mediaUrls[post.coverMediaId] : null
                  }
                  onDelete={(target) => setDeleteTarget(target)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete this story?"
        description="This will permanently remove the story and clean up any unused media associated with it."
        itemName={deleteTarget?.title}
        confirmLabel="Delete Story"
        loading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => {
          if (!deleting) setDeleteTarget(null);
        }}
      />
    </div>
  );
}

export default Posts;
