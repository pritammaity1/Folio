import { Link, useNavigate } from "react-router-dom";
import { EditorialHoverCard } from "../../../components/motion/EditorialMotion";
import Button from "../../../components/ui/Button";
import Card, { CardHeader } from "../../../components/ui/Card";
import EmptyState from "../../../components/ui/EmptyState";
import { Icon } from "../../../components/ui/Icon/Icon";
import Skeleton from "../../../components/ui/Skeleton";
import { formatDate, getTimestampMillis } from "../../../utils/format";
import type { Post, PostStatus } from "../../../types/post";

interface RecentActivityProps {
  posts: Post[];
  loading?: boolean;
  error?: string | null;
}

function getActionLabel(status: PostStatus) {
  switch (status) {
    case "published":
      return "Published issue";
    case "review":
      return "Submitted for review";
    case "scheduled":
      return "Scheduled release";
    case "archived":
      return "Archived story";
    default:
      return "Saved draft";
  }
}

export function RecentActivity({
  posts,
  loading = false,
  error = null,
}: RecentActivityProps) {
  const navigate = useNavigate();
  const timeline = [...posts]
    .sort(
      (a, b) =>
        getTimestampMillis(b.updatedAt ?? b.createdAt) -
        getTimestampMillis(a.updatedAt ?? a.createdAt),
    )
    .slice(0, 5);

  return (
    <EditorialHoverCard className="flex min-h-0 flex-1 flex-col">
      <Card className="flex min-h-0 flex-1 flex-col">
      <CardHeader className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">
            Activity Log
          </p>
          <h2 className="mt-1 font-display text-[23px] leading-tight tracking-[-0.02em] text-[var(--color-on-surface)]">
            Latest studio updates
          </h2>
        </div>

        <Link
          to="/posts"
          aria-label="All stories"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--color-outline-variant)] text-[var(--color-on-surface-variant)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] sm:h-8 sm:w-8"
        >
          <Icon name="chevron-right" size={15} />
        </Link>
      </CardHeader>

      {loading ? (
        <div className="space-y-4 p-4 sm:p-6">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-1 items-center p-4 sm:p-5">
          <EmptyState
            className="w-full py-10"
            icon="triangle-alert"
            title="Unable to load activity"
            description={error}
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate("/posts")}
              >
                Open Stories
              </Button>
            }
          />
        </div>
      ) : timeline.length === 0 ? (
        <div className="flex flex-1 items-center p-4 sm:p-5">
          <EmptyState
            className="w-full py-10"
            icon="activity"
            title="No recent activity"
            description="Edits, drafts, and publications will appear in your timeline."
          />
        </div>
      ) : (
        <div className="p-4 sm:p-6">
          <ol className="relative space-y-4 border-l border-[var(--color-outline-variant)] pl-4 sm:pl-5">
            {timeline.map((post) => (
              <li
                key={post.id}
                className="group relative rounded-[var(--radius-sm)] px-2 py-1 -mx-2 transition-colors duration-200 hover:bg-[var(--color-surface-container-low)]"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[21px] top-2.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--color-surface)] bg-[var(--color-primary)] sm:-left-[25px]"
                />
                <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--color-on-surface-variant)]">
                      {getActionLabel(post.status)}
                    </p>
                    <Link
                      to={`/posts/${post.id}`}
                      className="mt-0.5 block truncate font-body text-[13px] font-semibold text-[var(--color-on-surface)] transition-colors hover:text-[var(--color-primary)]"
                    >
                      {post.title || "Untitled story"}
                    </Link>
                  </div>

                  <span className="shrink-0 font-mono text-[10px] text-[var(--color-on-surface-variant)]">
                    {formatDate(post.updatedAt ?? post.createdAt)}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
      </Card>
    </EditorialHoverCard>
  );
}

export default RecentActivity;
