import { Icon } from "../../../components/ui/Icon/Icon";
import { AnimatedPillTabs } from "../../../components/motion/EditorialMotion";

export type MediaFilterType = "all" | "images";
export type MediaSortOption = "newest" | "oldest" | "name";

interface MediaFilterProps {
  search: string;
  type: MediaFilterType;
  sort: MediaSortOption;
  onSearchChange: (value: string) => void;
  onTypeChange: (value: MediaFilterType) => void;
  onSortChange: (value: MediaSortOption) => void;
}

export function MediaFilter({
  search,
  type,
  sort,
  onSearchChange,
  onTypeChange,
  onSortChange,
}: MediaFilterProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="relative min-w-0 flex-1">
        <Icon
          name="search"
          size={15}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-on-surface-variant)]"
        />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search media by file name..."
          aria-label="Search media"
          className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] pl-10 pr-3 font-body text-[13px] text-[var(--color-on-surface)] shadow-[var(--shadow-xs)] outline-none placeholder:text-[var(--color-on-surface-variant)]/70 focus:border-[var(--color-primary)]"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <AnimatedPillTabs
          layoutId="media-type-filter"
          value={type}
          onChange={onTypeChange}
          options={[
            { value: "images", label: "Images" },
            { value: "all", label: "All files" },
          ]}
        />

        <label className="relative flex h-10 items-center rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-3 shadow-[var(--shadow-xs)] focus-within:border-[var(--color-primary)]">
          <span className="mr-2 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--color-on-surface-variant)]">
            Sort
          </span>
          <select
            value={sort}
            onChange={(event) =>
              onSortChange(event.target.value as MediaSortOption)
            }
            aria-label="Sort media"
            className="cursor-pointer appearance-none border-0 bg-[var(--color-surface)] pr-5 font-body text-[12px] font-semibold text-[var(--color-on-surface)] outline-none"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="name">Name A–Z</option>
          </select>
          <Icon
            name="chevron-down"
            size={13}
            className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--color-on-surface-variant)]"
          />
        </label>
      </div>
    </div>
  );
}

export default MediaFilter;
