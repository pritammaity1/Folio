import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import { Icon } from "../../../components/ui/Icon/Icon";
import Button from "../../../components/ui/Button";
import EmptyState from "../../../components/ui/EmptyState";
import Skeleton from "../../../components/ui/Skeleton";
import {
  AnimatedPillTabs,
  EditorialFadeIn,
} from "../../../components/motion/EditorialMotion";
import { getMediaByIds } from "../../../services/firebase/media";
import { getPublishedPosts } from "../../../services/firebase/posts";
import { getUserName } from "../../../services/firebase/user";
import { formatDate, getReadingTime } from "../../../utils/format";
import type { Post } from "../../../types/post";

function BlogSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pb-16 pt-10 sm:px-8 lg:px-12 lg:pb-24 lg:pt-14">
      <Skeleton className="h-3 w-28" />
      <Skeleton className="mt-4 h-12 w-full max-w-2xl" />
      <Skeleton className="mt-4 h-5 w-full max-w-xl" />

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center lg:gap-12">
        <Skeleton className="aspect-[16/10] w-full rounded-[var(--radius-lg)]" />
        <div className="flex flex-col justify-center space-y-4">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-10 w-4/5" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-2/3" />
        </div>
      </div>

      <div className="mt-12 grid items-start gap-10 lg:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.75fr)]">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {[1, 2].map((item) => (
            <div key={item} className="space-y-4">
              <Skeleton className="aspect-[16/10] w-full rounded-[var(--radius-md)]" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
            </div>
          ))}
        </div>
        <Skeleton className="h-80 w-full rounded-[var(--radius-md)]" />
      </div>
    </div>
  );
}

function Blog() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [posts, setPosts] = useState<Post[]>([]);
  const [mediaUrls, setMediaUrls] = useState<Record<string, string>>({});
  const [authorNames, setAuthorNames] = useState<Record<string, string>>({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string>("all");
  const [retryTick, setRetryTick] = useState(0);

  const search = searchParams.get("q") ?? "";

  function setSearch(nextValue: string) {
    const nextParams = new URLSearchParams(searchParams);
    if (nextValue.trim()) {
      nextParams.set("q", nextValue);
    } else {
      nextParams.delete("q");
    }
    setSearchParams(nextParams, { replace: true });
  }

  function handleRetry() {
    setLoading(true);
    setError(null);
    setRetryTick((n) => n + 1);
  }

  useEffect(() => {
    let active = true;

    async function fetchPublished() {
      try {
        const publishedPosts = await getPublishedPosts();
        if (!active) return;

        setPosts(publishedPosts);

        const authorIds = [
          ...new Set(
            publishedPosts
              .map((post) => post.authorId)
              .filter((authorId): authorId is string => Boolean(authorId)),
          ),
        ];

        const coverMediaIds = [
          ...new Set(
            publishedPosts
              .map((post) => post.coverMediaId)
              .filter((mediaId): mediaId is string => Boolean(mediaId)),
          ),
        ];

        const [mediaById, authorEntries] = await Promise.all([
          getMediaByIds(coverMediaIds),
          Promise.all(
            authorIds.map(async (authorId) => {
              try {
                const name = await getUserName(authorId);
                return name ? { authorId, name } : null;
              } catch {
                return null;
              }
            }),
          ),
        ]);

        if (!active) return;

        const nextMediaUrls: Record<string, string> = {};
        Object.values(mediaById).forEach((media) => {
          if (media.status === "active" && media.url) {
            nextMediaUrls[media.id] = media.url;
          }
        });

        const nextAuthorNames: Record<string, string> = {};
        authorEntries.forEach((entry) => {
          if (entry) {
            nextAuthorNames[entry.authorId] = entry.name;
          }
        });

        setMediaUrls(nextMediaUrls);
        setAuthorNames(nextAuthorNames);
      } catch (loadError) {
        console.error("Failed to load published posts.", loadError);
        if (active) {
          setError("We couldn't load the stories right now. Please try again.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void fetchPublished();
    return () => {
      active = false;
    };
  }, [retryTick]);

  const topTags = useMemo(() => {
    const counts = new Map<string, number>();
    posts.forEach((post) => {
      post.tags?.forEach((tag) => {
        const clean = tag.trim().toLowerCase();
        if (clean) {
          counts.set(clean, (counts.get(clean) ?? 0) + 1);
        }
      });
    });

    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([tag, count]) => ({ value: tag, label: `#${tag}`, count }));
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return posts.filter((post) => {
      const matchesTag =
        selectedTag === "all" ||
        post.tags?.some((tag) => tag.toLowerCase() === selectedTag);

      if (!matchesTag) {
        return false;
      }

      if (!normalizedSearch) {
        return true;
      }

      const searchableText = [
        post.title,
        post.excerpt,
        post.tags.join(" "),
        authorNames[post.authorId] ?? post.authorName ?? "",
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedSearch);
    });
  }, [posts, search, selectedTag, authorNames]);

  const leadPost = filteredPosts[0];
  const restPosts = filteredPosts.slice(1);
  const latestSidebarPosts = posts.slice(0, 5);

  if (loading) {
    return (
      <main className="min-h-[70vh] bg-[var(--color-background)] text-[var(--color-on-surface)]">
        <BlogSkeleton />
      </main>
    );
  }

  return (
    <main className="bg-[var(--color-background)] text-[var(--color-on-surface)]">
      {/* Masthead */}
      <section className="border-b border-[var(--color-outline-variant)]">
        <div className="mx-auto w-full max-w-[1440px] px-4 pb-10 pt-10 sm:px-8 lg:px-12 lg:pb-12 lg:pt-14">
          <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2.5">
                <span
                  className="h-px w-6 bg-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <p className="font-body text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
                  Folio Journal
                </p>
              </div>

              <h1 className="mt-3 font-display text-[34px] leading-[1.03] tracking-[-0.035em] text-[var(--color-on-surface)] min-[375px]:text-[42px] sm:text-[54px] lg:text-[62px]">
                Stories worth sitting with.
              </h1>

              <p className="mt-4 max-w-xl font-body text-[15px] leading-7 text-[var(--color-on-surface-variant)] sm:text-[17px]">
                Long-form essays, field notes, and perspectives published by the
                Folio community.
              </p>
            </div>

            <label className="flex h-11 w-full items-center rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-3.5 shadow-[var(--shadow-xs)] transition-[border-color,box-shadow] duration-[var(--motion-fast)] focus-within:border-[var(--color-primary)] md:max-w-md lg:w-80 lg:shrink-0 xl:w-96">
              <Icon
                name="search"
                size={16}
                className="shrink-0 text-[var(--color-on-surface-variant)]"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search stories, tags, or authors..."
                aria-label="Search stories"
                className="ml-2.5 min-w-0 flex-1 border-0 bg-transparent font-body text-[13px] text-[var(--color-on-surface)] outline-none placeholder:text-[var(--color-on-surface-variant)]/75"
              />
              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearch("")}
                  className="ml-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--color-on-surface-variant)] hover:bg-[var(--color-surface-container-low)] hover:text-[var(--color-on-surface)]"
                >
                  <Icon name="x" size={14} />
                </button>
              )}
            </label>
          </div>

          {topTags.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <AnimatedPillTabs
                layoutId="journal-tag-filter"
                value={selectedTag}
                onChange={setSelectedTag}
                options={[
                  { value: "all", label: "All Stories", count: posts.length },
                  ...topTags,
                ]}
              />

              <span className="font-mono text-[11px] text-[var(--color-on-surface-variant)]">
                {filteredPosts.length}{" "}
                {filteredPosts.length === 1 ? "story" : "stories"}
              </span>
            </div>
          )}
        </div>
      </section>

      {error ? (
        <section className="mx-auto w-full max-w-[1440px] px-4 py-16 sm:px-8 lg:px-12">
          <EmptyState
            icon="triangle-alert"
            eyebrow="Unable to load"
            title="The journal is taking a moment."
            description={error}
            action={
              <Button variant="outline" onClick={handleRetry}>
                Try again
              </Button>
            }
          />
        </section>
      ) : filteredPosts.length === 0 ? (
        <section className="mx-auto w-full max-w-[1440px] px-4 py-16 sm:px-8 lg:px-12">
          <EmptyState
            icon="book-open"
            eyebrow={posts.length === 0 ? "The journal is quiet" : "No matches"}
            title={
              posts.length === 0
                ? "Published stories will appear here."
                : "Try another search or topic."
            }
            description={
              posts.length === 0
                ? "When a story is published from the writing desk, it becomes readable here automatically."
                : "No published essays matched your current search or tag filter."
            }
            action={
              posts.length === 0 ? (
                <Button
                  variant="primary"
                  onClick={() => navigate("/posts/new")}
                >
                  Write the first story
                </Button>
              ) : (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearch("");
                    setSelectedTag("all");
                  }}
                >
                  Reset filters
                </Button>
              )
            }
          />
        </section>
      ) : (
        <section className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12 lg:py-14">
          {/* Lead Featured Story */}
          {leadPost && (
            <EditorialFadeIn className="min-w-0">
              <article className="group grid gap-8 border-b border-[var(--color-outline-variant)] pb-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center lg:gap-12">
                <Link
                  to={`/stories/${leadPost.id}`}
                  aria-label={`Read ${leadPost.title || "featured story"}`}
                  className="relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] text-left"
                >
                  {leadPost.coverMediaId && mediaUrls[leadPost.coverMediaId] ? (
                    <img
                      src={mediaUrls[leadPost.coverMediaId]}
                      alt={leadPost.title}
                      fetchPriority="high"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <span
                        aria-hidden="true"
                        className="font-display text-[92px] italic text-[var(--color-outline)]/40"
                      >
                        F
                      </span>
                    </div>
                  )}
                </Link>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-body text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
                      Featured Story
                    </span>
                    <span className="font-mono text-[10px] text-[var(--color-on-surface-variant)]">
                      NO. 01
                    </span>
                    <span className="font-mono text-[10px] text-[var(--color-on-surface-variant)]">
                      {getReadingTime(leadPost.content)} min read
                    </span>
                  </div>

                  <Link
                    to={`/stories/${leadPost.id}`}
                    className="mt-4 block w-full text-left"
                  >
                    <h2 className="break-words [overflow-wrap:anywhere] font-display text-[28px] leading-[1.08] tracking-[-0.03em] text-[var(--color-on-surface)] transition-colors duration-[var(--motion-fast)] group-hover:text-[var(--color-primary)] min-[375px]:text-[34px] sm:text-[44px] sm:leading-[1.06]">
                      {leadPost.title}
                    </h2>
                  </Link>

                  {leadPost.excerpt && (
                    <p className="mt-4 break-words font-body text-[15px] leading-7 text-[var(--color-on-surface-variant)]">
                      {leadPost.excerpt}
                    </p>
                  )}

                  {leadPost.tags.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {leadPost.tags.slice(0, 3).map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setSelectedTag(tag.toLowerCase())}
                          className="min-h-[32px] max-w-full truncate rounded-full border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] px-3 py-1 font-body text-[10px] font-semibold text-[var(--color-on-surface-variant)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-outline-variant)] pt-5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-body text-[12px] font-semibold text-[var(--color-on-surface)]">
                        {authorNames[leadPost.authorId] ??
                          (leadPost.authorName?.trim() || "Author")}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] text-[var(--color-on-surface-variant)]">
                        {formatDate(leadPost.publishedAt ?? leadPost.createdAt)}
                      </p>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/stories/${leadPost.id}`)}
                      className="shrink-0"
                    >
                      <span>Read essay</span>
                      <Icon name="arrow-right" size={14} />
                    </Button>
                  </div>
                </div>
              </article>
            </EditorialFadeIn>
          )}

          {/* Archive Grid + Sticky Index */}
          <div className="mt-12 grid items-start gap-10 lg:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.75fr)]">
            {restPosts.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 xl:gap-8">
                {restPosts.map((post, index) => {
                  const imageUrl = post.coverMediaId
                    ? mediaUrls[post.coverMediaId]
                    : null;

                  return (
                    <EditorialFadeIn
                      key={post.id}
                      delay={index * 0.05}
                      className="h-full min-w-0"
                    >
                      <article className="group flex h-full flex-col justify-between overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)] transition-[transform,box-shadow,border-color] duration-[var(--motion-normal)] hover:-translate-y-0.5 hover:border-[var(--color-outline)] hover:shadow-[var(--shadow-md)]">
                        <div>
                          <Link
                            to={`/stories/${post.id}`}
                            aria-label={`Read ${post.title || "story"}`}
                            className="block aspect-[16/10] w-full overflow-hidden bg-[var(--color-surface-container-low)] text-left"
                          >
                            {imageUrl ? (
                              <img
                                src={imageUrl}
                                alt={post.title}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center">
                                <span
                                  aria-hidden="true"
                                  className="font-display text-[56px] italic text-[var(--color-outline)]/40"
                                >
                                  F
                                </span>
                              </div>
                            )}
                          </Link>

                          <div className="p-5 sm:p-6">
                            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--color-on-surface-variant)]">
                              <span className="text-[var(--color-primary)]">
                                NO. {String(index + 2).padStart(2, "0")}
                              </span>
                              <span>{getReadingTime(post.content)} min read</span>
                            </div>

                            <Link
                              to={`/stories/${post.id}`}
                              className="mt-3 block w-full text-left"
                            >
                              <h3 className="break-words [overflow-wrap:anywhere] font-display text-[22px] leading-[1.14] tracking-[-0.02em] text-[var(--color-on-surface)] transition-colors group-hover:text-[var(--color-primary)] sm:text-[24px]">
                                {post.title}
                              </h3>
                            </Link>

                            {post.excerpt && (
                              <p className="mt-3 line-clamp-3 break-words font-body text-[13px] leading-6 text-[var(--color-on-surface-variant)]">
                                {post.excerpt}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 border-t border-[var(--color-outline-variant)] px-5 py-4 sm:px-6">
                          <div className="min-w-0">
                            <p className="truncate font-body text-[12px] font-medium text-[var(--color-on-surface)]">
                              {authorNames[post.authorId] ??
                                (post.authorName?.trim() || "Author")}
                            </p>
                            <p className="font-mono text-[10px] text-[var(--color-on-surface-variant)]">
                              {formatDate(post.publishedAt ?? post.createdAt)}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => navigate(`/stories/${post.id}`)}
                            aria-label={`Read ${post.title}`}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--color-outline-variant)] text-[var(--color-on-surface)] transition-colors group-hover:border-[var(--color-primary)] group-hover:bg-[var(--color-primary)] group-hover:text-[var(--color-on-primary)] sm:h-8 sm:w-8"
                          >
                            <Icon name="arrow-right" size={14} />
                          </button>
                        </div>
                      </article>
                    </EditorialFadeIn>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-[var(--radius-md)] border border-dashed border-[var(--color-outline-variant)] p-8 text-center">
                <p className="font-body text-[13px] text-[var(--color-on-surface-variant)]">
                  Showing the featured story above. Publish more stories to
                  populate the archive grid.
                </p>
              </div>
            )}

            <aside className="min-w-0 self-start lg:sticky lg:top-24">
              <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)] lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto">
                <div className="flex items-end justify-between border-b border-[var(--color-outline-variant)] px-5 py-4">
                  <div>
                    <p className="font-body text-[9px] font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">
                      Issue Index
                    </p>
                    <h2 className="mt-1 font-display text-[22px] leading-none tracking-[-0.02em] text-[var(--color-on-surface)]">
                      Latest Dispatches
                    </h2>
                  </div>
                  <span className="font-mono text-[10px] text-[var(--color-on-surface-variant)]">
                    {latestSidebarPosts.length}
                  </span>
                </div>

                <div className="divide-y divide-[var(--color-outline-variant)]">
                  {latestSidebarPosts.map((post, index) => (
                    <button
                      key={post.id}
                      type="button"
                      onClick={() => navigate(`/stories/${post.id}`)}
                      className="group flex w-full items-start gap-3.5 px-5 py-4 text-left transition-colors hover:bg-[var(--color-surface-container-low)]"
                    >
                      <span className="pt-0.5 font-mono text-[11px] text-[var(--color-on-surface-variant)]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block break-words [overflow-wrap:anywhere] font-display text-[17px] leading-[1.2] tracking-[-0.015em] text-[var(--color-on-surface)] transition-colors group-hover:text-[var(--color-primary)]">
                          {post.title}
                        </span>
                        <span className="mt-1.5 block font-mono text-[10px] text-[var(--color-on-surface-variant)]">
                          {authorNames[post.authorId] ??
                            (post.authorName?.trim() || "Author")}{" "}
                          · {getReadingTime(post.content)}m
                        </span>
                      </span>
                      <Icon
                        name="arrow-right"
                        size={14}
                        className="mt-1 shrink-0 text-[var(--color-outline)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--color-primary)]"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </section>
      )}
    </main>
  );
}

export default Blog;
