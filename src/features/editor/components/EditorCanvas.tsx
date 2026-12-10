import FeaturedImage from "./FeaturedImage";
import StoryEditor from "./StoryEditor";

interface EditorCanvasProps {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverPreviewUrl: string | null;
  wordCount: number;
  readingTime: number;
  uploadingCover: boolean;
  disabled: boolean;
  onTitleChange: (value: string) => void;
  onSlugChange: (value: string) => void;
  onExcerptChange: (value: string) => void;
  onContentChange: (value: string) => void;
  onUploadCover: (file: File) => void;
  onSelectExistingCover?: (mediaId: string, url: string) => void;
  onRemoveCover: () => void;
}

function EditorCanvas({
  title,
  slug,
  excerpt,
  content,
  coverPreviewUrl,
  wordCount,
  readingTime,
  uploadingCover,
  disabled,
  onTitleChange,
  onSlugChange,
  onExcerptChange,
  onContentChange,
  onUploadCover,
  onSelectExistingCover,
  onRemoveCover,
}: EditorCanvasProps) {
  return (
    <article className="overflow-x-clip rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)]">
      <header className="border-b border-[var(--color-outline-variant)] px-4 py-3.5 sm:px-8 sm:py-4">
        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--color-primary)]" />
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-on-surface-variant)]">
              Editorial Sheet
            </span>
          </div>

          <div className="flex items-center gap-3 font-mono text-[10px] text-[var(--color-on-surface-variant)]">
            <span>{wordCount.toLocaleString()} words</span>
            <span>·</span>
            <span>{readingTime} min read</span>
          </div>
        </div>
      </header>

      <div className="px-4 py-6 sm:px-10 sm:py-10">
        <section>
          <input
            type="text"
            value={title}
            onChange={(event) => onTitleChange(event.target.value)}
            placeholder="Write your headline..."
            disabled={disabled}
            aria-label="Story headline"
            className="w-full rounded-[var(--radius-sm)] border-0 bg-transparent p-0 font-display text-[clamp(24px,5vw,56px)] font-medium leading-[1.06] tracking-[-0.04em] text-[var(--color-on-surface)] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-primary)] placeholder:text-[var(--color-on-surface-variant)]/65 disabled:cursor-not-allowed disabled:opacity-60 sm:leading-[1.03]"
          />
        </section>

        <section className="mt-6">
          <div className="flex items-center gap-3 border-y border-[var(--color-outline-variant)] py-3 transition-colors focus-within:border-[var(--color-primary)]">
            <span className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--color-on-surface-variant)]">
              Slug
            </span>
            <span className="hidden shrink-0 font-mono text-[11px] text-[var(--color-on-surface-variant)] sm:inline">
              folio.studio/stories/
            </span>
            <input
              type="text"
              value={slug}
              onChange={(event) => onSlugChange(event.target.value)}
              placeholder="story-slug"
              disabled={disabled}
              aria-label="Story slug"
              className="min-w-0 flex-1 border-0 bg-transparent p-0 font-mono text-[12px] text-[var(--color-on-surface)] outline-none placeholder:text-[var(--color-on-surface-variant)]/65 disabled:opacity-60"
            />
          </div>
        </section>

        <section className="mt-6">
          <textarea
            value={excerpt}
            maxLength={300}
            onChange={(event) => onExcerptChange(event.target.value)}
            placeholder="Write a brief standfirst or introduction for readers..."
            disabled={disabled}
            rows={2}
            aria-label="Story excerpt"
            className="w-full resize-none rounded-[var(--radius-sm)] border-0 bg-transparent p-0 font-display text-[16px] italic leading-[1.6] text-[var(--color-on-surface-variant)] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-primary)] placeholder:text-[var(--color-on-surface-variant)]/65 disabled:opacity-60 sm:text-[19px]"
          />
          <div className="mt-1.5 flex justify-end">
            <span className="font-mono text-[10px] tabular-nums text-[var(--color-on-surface-variant)]">
              {excerpt.length}/300
            </span>
          </div>
        </section>

        <div className="mt-8 border-t border-[var(--color-outline-variant)] pt-8">
          <FeaturedImage
            imageUrl={coverPreviewUrl}
            uploading={uploadingCover}
            disabled={disabled}
            onSelect={onUploadCover}
            onSelectExisting={onSelectExistingCover}
            onRemove={onRemoveCover}
          />
        </div>

        <StoryEditor
          content={content}
          wordCount={wordCount}
          readingTime={readingTime}
          disabled={disabled}
          onChange={onContentChange}
        />
      </div>
    </article>
  );
}

export default EditorCanvas;
