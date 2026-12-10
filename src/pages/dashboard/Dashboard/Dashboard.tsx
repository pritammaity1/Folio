import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import Button from "../../../components/ui/Button";
import Card, { CardHeader } from "../../../components/ui/Card";
import EmptyState from "../../../components/ui/EmptyState";
import { Icon } from "../../../components/ui/Icon/Icon";
import PageHeader from "../../../components/ui/PageHeader";
import Skeleton from "../../../components/ui/Skeleton";
import {
  EditorialFadeIn,
  EditorialHoverCard,
  EditorialSpotlight,
  SlidingCounter,
} from "../../../components/motion/EditorialMotion";
import { useAuth } from "../../../features/auth/hooks/useAuth";
import { ReaderActivity } from "../../../features/dashboard/components/ReaderActivity";
import { TopPerformingPosts } from "../../../features/dashboard/components/TopPerformingPosts";
import { RecentActivity } from "../../../features/dashboard/components/RecentActivity";
import PostStatusBadge from "../../../features/posts/components/PostStatusBadge";
import { getAllPosts } from "../../../services/firebase/posts";
import {
  formatDate,
  getDisplayName,
  getReadingTime,
  getTimestampMillis,
} from "../../../utils/format";
import type { Post } from "../../../types/post";

function getGreeting(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  if (hour < 21) return "Good evening";
  return "Good night";
}

function MetricCard({
  index,
  label,
  value,
  description,
  to,
  accentTone = "default",
  delay = 0,
}: {
  index: string;
  label: string;
  value: number;
  description: string;
  to: string;
  accentTone?: "default" | "live" | "warm";
  delay?: number;
}) {
  return (
    <EditorialFadeIn delay={delay}>
      <Link
        to={to}
        className="group block focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2 rounded-[var(--radius-md)]"
      >
        <Card className="relative p-5 transition-[border-color,box-shadow,transform,background-color] duration-[var(--motion-normal)] ease-[var(--ease-standard)] hover:-translate-y-0.5 hover:border-[color-mix(in_srgb,var(--color-primary)_42%,var(--color-outline))] hover:shadow-[var(--shadow-md)]">
          <EditorialSpotlight size={200} />

          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-[var(--color-primary)] transition-transform duration-300 ease-[var(--ease-standard)] group-hover:scale-x-100"
          />

          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-on-surface-variant)] transition-colors group-hover:text-[var(--color-on-surface)]">
                {label}
              </p>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium tracking-[0.08em] text-[var(--color-on-surface-variant)] transition-colors group-hover:text-[var(--color-primary)]">
                {accentTone === "live" && (
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[var(--color-success)]"
                    aria-hidden="true"
                  />
                )}
                {accentTone === "warm" && value > 0 && (
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)]"
                    aria-hidden="true"
                  />
                )}
                <span>{index}</span>
              </span>
            </div>

            <div className="mt-3 flex items-baseline justify-between gap-3">
              <p className="font-display text-[36px] leading-none tracking-[-0.03em] text-[var(--color-on-surface)]">
                <SlidingCounter value={value} />
              </p>

              <Icon
                name="arrow-up-right"
                size={15}
                className="shrink-0 text-[var(--color-on-surface-variant)] opacity-0 transition-[opacity,transform,color] duration-[var(--motion-fast)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--color-primary)] group-hover:opacity-100"
              />
            </div>

            <p className="mt-2.5 font-body text-[12px] leading-5 text-[var(--color-on-surface-variant)]">
              {description}
            </p>
          </div>
        </Card>
      </Link>
    </EditorialFadeIn>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState(() => new Date());
  const [posts, setPosts] = useState<Post[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [postsError, setPostsError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentTime(new Date());
    }, 60_000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadPosts() {
      if (!user?.uid) {
        if (active) {
          setPosts([]);
          setPostsError(null);
          setLoadingPosts(false);
        }
        return;
      }

      try {
        setLoadingPosts(true);
        setPostsError(null);

        const nextPosts = await getAllPosts(user.uid);
        if (active) {
          setPosts(nextPosts);
        }
      } catch (error) {
        console.error("Failed to load dashboard posts.", error);
        if (active) {
          setPostsError("We couldn't load your stories right now.");
          setPosts([]);
        }
      } finally {
        if (active) {
          setLoadingPosts(false);
        }
      }
    }

    void loadPosts();
    return () => {
      active = false;
    };
  }, [user?.uid, retryCount]);

  const greeting = getGreeting(currentTime.getHours());
  const userName = getDisplayName(user?.displayName, user?.email, "Editor");

  const formattedDate = currentTime.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const publishedCount = useMemo(
    () => posts.filter((post) => post.status === "published").length,
    [posts],
  );
  const draftCount = useMemo(
    () => posts.filter((post) => post.status === "draft").length,
    [posts],
  );
  const reviewCount = useMemo(
    () => posts.filter((post) => post.status === "review").length,
    [posts],
  );

  const recentPosts = useMemo(() => {
    return [...posts]
      .sort(
        (first, second) =>
          getTimestampMillis(second.updatedAt ?? second.createdAt) -
          getTimestampMillis(first.updatedAt ?? first.createdAt),
      )
      .slice(0, 5);
  }, [posts]);

  const attentionCount = draftCount + reviewCount;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={`CMS Command Center · ${formattedDate}`}
        title={`${greeting}, ${userName}.`}
        description="Monitor publication health, edit drafts in progress, and ship new stories."
        actions={
          <>
            <Link to="/blog">
              <Button variant="ghost">
                <Icon name="external-link" size={14} />
                <span>View Journal</span>
              </Button>
            </Link>
            <Link to="/media">
              <Button variant="outline">
                <Icon name="upload" size={15} />
                <span>Upload Media</span>
              </Button>
            </Link>
            <Link to="/posts/new">
              <Button variant="primary">
                <Icon name="plus" size={15} />
                <span>New Story</span>
              </Button>
            </Link>
          </>
        }
      />

      {/* KPI Strip */}
      <section
        aria-label="Content overview"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <MetricCard
          index="01"
          label="Total Stories"
          value={posts.length}
          description="Entries in your CMS"
          to="/posts"
          delay={0}
        />
        <MetricCard
          index="02"
          label="Published"
          value={publishedCount}
          description="Live in the Journal"
          to="/posts?status=published"
          accentTone="live"
          delay={0.05}
        />
        <MetricCard
          index="03"
          label="Drafts"
          value={draftCount}
          description="Works in progress"
          to="/posts?status=draft"
          accentTone="warm"
          delay={0.1}
        />
        <MetricCard
          index="04"
          label="In Review"
          value={reviewCount}
          description="Awaiting editorial sign-off"
          to="/posts?status=review"
          accentTone="warm"
          delay={0.15}
        />
      </section>

      {/* Main Studio Grid: Reader Engagement + Writing Desk */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(320px,0.95fr)]">
        <EditorialFadeIn delay={0.1} className="h-full min-w-0">
          <ReaderActivity />
        </EditorialFadeIn>

        <EditorialFadeIn delay={0.14} className="h-full min-w-0">
          <div className="flex h-full flex-col gap-6">
            <EditorialHoverCard className="shrink-0">
              <Card>
                <CardHeader>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">
                  Editorial Queue
                </p>
                <h2 className="mt-1 font-display text-[23px] leading-tight tracking-[-0.02em] text-[var(--color-on-surface)]">
                  Continue writing
                </h2>
              </CardHeader>

              <div className="p-5 sm:p-6">
                {attentionCount > 0 ? (
                  <>
                    <div className="flex items-start gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-surface-container-low)] text-[var(--color-primary)]">
                        <Icon name="file-text" size={18} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="font-body text-[14px] font-semibold text-[var(--color-on-surface)]">
                          {attentionCount}{" "}
                          {attentionCount === 1
                            ? "story needs"
                            : "stories need"}{" "}
                          attention
                        </p>
                        <p className="mt-1 font-body text-[12px] leading-5 text-[var(--color-on-surface-variant)]">
                          {draftCount > 0
                            ? `${draftCount} ${draftCount === 1 ? "draft" : "drafts"} in progress`
                            : "No drafts"}
                          {reviewCount > 0
                            ? ` · ${reviewCount} ${reviewCount === 1 ? "story" : "stories"} in review`
                            : ""}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {draftCount > 0 && (
                        <Link to="/posts?status=draft">
                          <Button variant="secondary" size="sm">
                            <span>Open drafts</span>
                            <Icon name="chevron-right" size={14} />
                          </Button>
                        </Link>
                      )}
                      {reviewCount > 0 && (
                        <Link to="/posts?status=review">
                          <Button variant="primary" size="sm">
                            <span>Review queue</span>
                            <Icon name="chevron-right" size={14} />
                          </Button>
                        </Link>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="font-body text-[14px] font-semibold text-[var(--color-on-surface)]">
                        Writing desk is clear
                      </p>
                      <p className="mt-1 font-body text-[12px] text-[var(--color-on-surface-variant)]">
                        Ready for your next essay.
                      </p>
                    </div>
                    <Link to="/posts/new" className="shrink-0">
                      <Button variant="primary" size="sm">
                        <Icon name="plus" size={14} />
                        <span>Write</span>
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
              </Card>
            </EditorialHoverCard>

            <RecentActivity posts={posts} loading={loadingPosts} error={postsError} />
          </div>
        </EditorialFadeIn>
      </div>

      {/* Bottom Row: Publication Table + Published Highlights */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <EditorialFadeIn delay={0.18} className="min-w-0">
          <EditorialHoverCard className="h-full">
            <Card className="h-full">
              <CardHeader className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">
                  Content Pipeline
                </p>
                <h2 className="mt-1 font-display text-[23px] leading-tight tracking-[-0.02em] text-[var(--color-on-surface)]">
                  Recent stories
                </h2>
              </div>

              <Link
                to="/posts"
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-body text-[12px] font-semibold text-[var(--color-primary)] hover:underline"
              >
                <span>Manage all</span>
                <Icon name="chevron-right" size={14} />
              </Link>
            </CardHeader>

            {postsError ? (
              <div className="p-4 sm:p-6">
                <EmptyState
                  icon="triangle-alert"
                  title="Unable to load stories"
                  description={postsError}
                  action={
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setRetryCount((n) => n + 1)}
                    >
                      Try again
                    </Button>
                  }
                />
              </div>
            ) : loadingPosts ? (
              <div className="divide-y divide-[var(--color-outline-variant)]">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-4 px-4 py-4 sm:px-6"
                  >
                    <Skeleton className="h-10 w-10 shrink-0" />
                    <div className="min-w-0 flex-1 space-y-2">
                      <Skeleton className="h-4 w-2/5" />
                      <Skeleton className="h-3 w-1/4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : recentPosts.length === 0 ? (
              <div className="p-4 sm:p-6">
                <EmptyState
                  icon="posts"
                  title="Your publication starts here."
                  description="Create your first story to populate your CMS pipeline."
                  action={
                    <Link to="/posts/new">
                      <Button variant="primary" size="sm">
                        <Icon name="plus" size={14} />
                        <span>Create Story</span>
                      </Button>
                    </Link>
                  }
                />
              </div>
            ) : (
              <div className="divide-y divide-[var(--color-outline-variant)]">
                {recentPosts.map((post) => (
                  <div
                    key={post.id}
                    className="group/row flex flex-col items-start gap-2.5 px-4 py-3.5 transition-colors duration-200 hover:bg-[var(--color-surface-container-low)] sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6"
                  >
                    <Link
                      to={`/posts/${post.id}`}
                      className="w-full min-w-0 sm:flex-1"
                    >
                      <p className="truncate font-display text-[18px] leading-snug text-[var(--color-on-surface)] transition-colors group-hover/row:text-[var(--color-primary)]">
                        {post.title || "Untitled story"}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[10px] text-[var(--color-on-surface-variant)]">
                        {formatDate(post.updatedAt ?? post.createdAt)} ·{" "}
                        {getReadingTime(post.content)} min read
                      </p>
                    </Link>

                    <div className="flex w-full items-center justify-between gap-2.5 sm:w-auto sm:shrink-0">
                      <PostStatusBadge status={post.status} />
                      <Link
                        to={`/posts/${post.id}/edit`}
                        aria-label={`Edit ${post.title}`}
                        className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--color-on-surface-variant)] transition-colors hover:bg-[var(--color-surface)] hover:text-[var(--color-primary)] sm:h-8 sm:w-8"
                      >
                        <Icon name="pencil" size={13} />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
            </Card>
          </EditorialHoverCard>
        </EditorialFadeIn>

        <EditorialFadeIn delay={0.22} className="min-w-0">
          <TopPerformingPosts
            posts={posts}
            loading={loadingPosts}
            error={postsError}
          />
        </EditorialFadeIn>
      </div>
    </div>
  );
}
