import { Icon } from "../../../components/ui/Icon/Icon";
import Button from "../../../components/ui/Button";
import { AnimatedPillTabs } from "../../../components/motion/EditorialMotion";
import { cn } from "../../../lib/cn";
import type { PostStatus } from "../../../types/post";

export type PostStatusFilter = "all" | PostStatus;
export type PostSortOption = "newest" | "oldest" | "title";
export type PostViewMode = "list" | "grid";

interface PostFilterProps {
  searchQuery: string;
  status: PostStatusFilter;
  sortBy: PostSortOption;
  viewMode: PostViewMode;
  counts?: {
    all: number;
    published: number;
    draft: number;
    review: number;
    scheduled?: number;
    archived?: number;
  };
  onSearchChange: (value: string) => void;
  onStatusChange: (value: PostStatusFilter) => void;
  onSortChange: (value: PostSortOption) => void;
  onViewModeChange: (mode: PostViewMode) => void;
  onClear: () => void;
}

function PostFilter({
  searchQuery,
  status,
  sortBy,
  viewMode,
  counts,
  onSearchChange,
  onStatusChange,
  onSortChange,
  onViewModeChange,
  onClear,
}: PostFilterProps) {
  const hasFilters =
    searchQuery.trim().length > 0 || status !== "all" || sortBy !== "newest";

  const statusOptions: Array<{
    value: PostStatusFilter;
    label: string;
    count?: number;
  }> = [
    { value: "all", label: "All", count: counts?.all },
    { value: "published", label: "Published", count: counts?.published },
    { value: "draft", label: "Drafts", count: counts?.draft },
    { value: "review", label: "In Review", count: counts?.review },
    ...(counts?.scheduled || status === "scheduled"
      ? [
          {
            value: "scheduled" as const,
            label: "Scheduled",
            count: counts?.scheduled ?? 0,
          },
        ]
      : []),
    ...(counts?.archived || status === "archived"
      ? [
          {
            value: "archived" as const,
            label: "Archived",
            count: counts?.archived ?? 0,
          },
        ]
      : []),
  ];

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <AnimatedPillTabs
          layoutId="posts-status-filter"
          value={status}
          onChange={onStatusChange}
          options={statusOptions}
        />

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <div
            role="group"
            aria-label="View layout"
            className="inline-flex h-9 items-center rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-0.5 shadow-[var(--shadow-xs)]"
          >
            <button
              type="button"
              aria-label="Table view"
              aria-pressed={viewMode === "list"}
              onClick={() => onViewModeChange("list")}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-[4px] transition-colors",
                viewMode === "list"
                  ? "bg-[var(--color-surface-container-low)] text-[var(--color-primary)]"
                  : "text-[var(--color-on-surface-variant)] hover:text-[var(--color-on-surface)]",
              )}
            >
              <Icon name="list" size={14} />
            </button>
            <button
              type="button"
              aria-label="Grid view"
              aria-pressed={viewMode === "grid"}
              onClick={() => onViewModeChange("grid")}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-[4px] transition-colors",
                viewMode === "grid"
                  ? "bg-[var(--color-surface-container-low)] text-[var(--color-primary)]"
                  : "text-[var(--color-on-surface-variant)] hover:text-[var(--color-on-surface)]",
              )}
            >
              <Icon name="grid" size={14} />
            </button>
          </div>

          <label className="relative flex h-9 items-center rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-3 shadow-[var(--shadow-xs)]">
            <span className="mr-2 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--color-on-surface-variant)]">
              Sort
            </span>
            <select
              value={sortBy}
              onChange={(event) =>
                onSortChange(event.target.value as PostSortOption)
              }
              aria-label="Sort stories"
              className="cursor-pointer appearance-none border-0 bg-[var(--color-surface)] pr-5 font-body text-[12px] font-semibold text-[var(--color-on-surface)] outline-none"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="title">Title</option>
            </select>
            <Icon
              name="chevron-down"
              size={13}
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--color-on-surface-variant)]"
            />
          </label>

          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={onClear}>
              <Icon name="rotate-ccw" size={13} />
              <span>Clear</span>
            </Button>
          )}
        </div>
      </div>

      <label className="flex h-10 w-full items-center rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-3.5 shadow-[var(--shadow-xs)] transition-[border-color] focus-within:border-[var(--color-primary)]">
        <Icon
          name="search"
          size={15}
          className="shrink-0 text-[var(--color-on-surface-variant)]"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search stories by title, excerpt, slug, or tag..."
          aria-label="Search posts"
          className="ml-2.5 min-w-0 flex-1 border-0 bg-transparent font-body text-[13px] text-[var(--color-on-surface)] outline-none placeholder:text-[var(--color-on-surface-variant)]/70"
        />
        {searchQuery && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => onSearchChange("")}
            className="ml-2 flex h-8 w-8 items-center justify-center rounded-full text-[var(--color-on-surface-variant)] hover:bg-[var(--color-surface-container-low)] hover:text-[var(--color-on-surface)]"
          >
            <Icon name="x" size={13} />
          </button>
        )}
      </label>
    </section>
  );
}

export default PostFilter;
