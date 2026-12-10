import { Link, useNavigate } from "react-router-dom";
import { EditorialHoverCard } from "../../../components/motion/EditorialMotion";
import Card, { CardHeader } from "../../../components/ui/Card";
import EmptyState from "../../../components/ui/EmptyState";
import Button from "../../../components/ui/Button";
import { Icon } from "../../../components/ui/Icon/Icon";
import Skeleton from "../../../components/ui/Skeleton";
import {
  formatDate,
  getReadingTime,
  getTimestampMillis,
} from "../../../utils/format";
import type { Post } from "../../../types/post";

interface TopPerformingPostsProps {
  posts: Post[];
  loading?: boolean;
  error?: string | null;
}

export function TopPerformingPosts({
  posts,
  loading = false,
  error = null,
}: TopPerformingPostsProps) {
  const navigate = useNavigate();
  const publishedPosts = [...posts]
    .filter((post) => post.status === "published")
    .sort(
      (a, b) =>
        getTimestampMillis(b.publishedAt ?? b.createdAt) -
        getTimestampMillis(a.publishedAt ?? a.createdAt),
    )
    .slice(0, 4);

  return (
    <EditorialHoverCard className="h-full">
      <Card className="flex h-full flex-col">
      <CardHeader className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">
            Live Issues
          </p>
          <h2 className="mt-1 font-display text-[23px] leading-tight tracking-[-0.02em] text-[var(--color-on-surface)]">
            Published highlights
          </h2>
        </div>

        <Link
          to="/blog"
          aria-label="Open public journal"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--color-outline-variant)] text-[var(--color-on-surface-variant)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] sm:h-8 sm:w-8"
        >
          <Icon name="external-link" size={14} />
        </Link>
      </CardHeader>

      {loading ? (
        <div className="divide-y divide-[var(--color-outline-variant)]">
          {[0, 1, 2].map((item) => (
            <div key={item} className="space-y-2 px-4 py-4 sm:px-6">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-36" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-1 items-center p-4 sm:p-5">
          <EmptyState
            className="w-full py-10"
            icon="triangle-alert"
            title="Unable to load highlights"
            description={error}
          />
        </div>
      ) : publishedPosts.length === 0 ? (
        <div className="flex flex-1 items-center p-4 sm:p-5">
          <EmptyState
            className="w-full py-10"
            icon="book-open"
            title="No published issues yet"
            description="Publish a story to feature it live in the Journal."
            action={
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate("/posts/new")}
              >
                Publish first story
              </Button>
            }
          />
        </div>
      ) : (
        <div className="divide-y divide-[var(--color-outline-variant)]">
          {publishedPosts.map((post, index) => (
            <div
              key={post.id}
              className="group/row flex items-start justify-between gap-2.5 px-4 py-4 transition-colors duration-200 hover:bg-[var(--color-surface-container-low)] sm:gap-4 sm:px-6"
            >
              <div className="flex min-w-0 flex-1 items-start gap-3 sm:gap-3.5">
                <span className="mt-1 shrink-0 font-mono text-[11px] font-semibold text-[var(--color-primary)]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <Link
                    to={`/stories/${post.id}`}
                    className="block truncate font-display text-[17px] leading-snug tracking-[-0.015em] text-[var(--color-on-surface)] transition-colors group-hover/row:text-[var(--color-primary)] sm:text-[18px]"
                  >
                    {post.title}
                  </Link>
                  <p className="mt-1 truncate font-mono text-[10px] text-[var(--color-on-surface-variant)]">
                    {formatDate(post.publishedAt ?? post.createdAt)} ·{" "}
                    {getReadingTime(post.content)} min read
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
                <Link
                  to={`/posts/${post.id}/edit`}
                  aria-label={`Edit ${post.title}`}
                  title="Edit story"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--color-on-surface-variant)] transition-colors hover:bg-[var(--color-surface)] hover:text-[var(--color-primary)] sm:h-8 sm:w-8"
                >
                  <Icon name="pencil" size={13} />
                </Link>
                <Link
                  to={`/stories/${post.id}`}
                  aria-label={`Read ${post.title}`}
                  title="Read in Journal"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--color-on-surface-variant)] transition-colors hover:bg-[var(--color-surface)] hover:text-[var(--color-primary)] sm:h-8 sm:w-8"
                >
                  <Icon name="arrow-up-right" size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
      </Card>
    </EditorialHoverCard>
  );
}

export default TopPerformingPosts;
