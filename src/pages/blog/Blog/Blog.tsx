import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Icon } from "../../../components/ui/Icon/Icon";
import { getMediaById } from "../../../services/firebase/media";
import { getPublishedPosts } from "../../../services/firebase/posts";
import { getUserName } from "../../../services/firebase/user";
import type { Post } from "../../../types/post";

function BlogSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[var(--canvas-width)] px-5 pb-16 pt-12 sm:px-8 lg:px-10 lg:pb-24 lg:pt-16">
      <div className="h-3 w-24 animate-pulse rounded-full bg-[var(--color-surface-container-low)]" />

      <div className="mt-4 h-12 w-full max-w-2xl animate-pulse rounded-[8px] bg-[var(--color-surface-container-low)]" />

      <div className="mt-4 h-5 w-full max-w-xl animate-pulse rounded-[8px] bg-[var(--color-surface-container-low)]" />

      <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(300px,0.8fr)]">
        <div className="space-y-8">
          <div className="overflow-hidden rounded-[14px] border border-[var(--color-outline-variant)] bg-[var(--color-surface)]">
            <div className="h-[440px] animate-pulse bg-[var(--color-surface-container-low)]" />

            <div className="space-y-4 p-7">
              <div className="h-3 w-24 animate-pulse rounded-full bg-[var(--color-surface-container-low)]" />
              <div className="h-10 w-full max-w-2xl animate-pulse rounded-[8px] bg-[var(--color-surface-container-low)]" />
              <div className="h-5 w-full max-w-xl animate-pulse rounded-[8px] bg-[var(--color-surface-container-low)]" />
            </div>
          </div>

          <div className="overflow-hidden rounded-[14px] border border-[var(--color-outline-variant)] bg-[var(--color-surface)]">
            <div className="h-[360px] animate-pulse bg-[var(--color-surface-container-low)]" />
          </div>
        </div>

        <div className="space-y-4">
          <div className="h-24 animate-pulse rounded-[12px] bg-[var(--color-surface-container-low)]" />
          <div className="h-28 animate-pulse rounded-[12px] bg-[var(--color-surface-container-low)]" />
          <div className="h-28 animate-pulse rounded-[12px] bg-[var(--color-surface-container-low)]" />
          <div className="h-28 animate-pulse rounded-[12px] bg-[var(--color-surface-container-low)]" />
        </div>
      </div>
    </div>
  );
}

function Blog() {
  const navigate = useNavigate();

  const [posts, setPosts] = useState<Post[]>([]);
  const [mediaUrls, setMediaUrls] = useState<Record<string, string>>({});
  const [authorNames, setAuthorNames] = useState<Record<string, string>>({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;

    async function loadPosts() {
      try {
        setLoading(true);
        setError(null);

        const publishedPosts = await getPublishedPosts();

        if (!active) {
          return;
        }

        setPosts(publishedPosts);

        const authorIds = [
          ...new Set(
            publishedPosts
              .map((post) => post.authorId)
              .filter((authorId): authorId is string => Boolean(authorId)),
          ),
        ];

        const [mediaEntries, authorEntries] = await Promise.all([
          Promise.all(
            publishedPosts.map(async (post) => {
              if (!post.coverMediaId) {
                return null;
              }

              try {
                const media = await getMediaById(post.coverMediaId);

                if (!media || media.status !== "active" || !media.url) {
                  return null;
                }

                return {
                  mediaId: post.coverMediaId,
                  url: media.url,
                };
              } catch (mediaError) {
                console.error(
                  `Failed to load media for post ${post.id}.`,
                  mediaError,
                );

                return null;
              }
            }),
          ),

          Promise.all(
            authorIds.map(async (authorId) => {
              try {
                const name = await getUserName(authorId);

                if (!name) {
                  return null;
                }

                return {
                  authorId,
                  name,
                };
              } catch (authorError) {
                console.error(
                  `Failed to load author ${authorId}.`,
                  authorError,
                );

                return null;
              }
            }),
          ),
        ]);

        if (!active) {
          return;
        }

        const nextMediaUrls: Record<string, string> = {};

        mediaEntries.forEach((entry) => {
          if (entry) {
            nextMediaUrls[entry.mediaId] = entry.url;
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

    void loadPosts();

    return () => {
      active = false;
    };
  }, []);

  const filteredPosts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    if (!normalizedSearch) {
      return posts;
    }

    return posts.filter((post) => {
      const searchableText = [post.title, post.excerpt, post.tags.join(" ")]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedSearch);
    });
  }, [posts, search]);

  const latestPosts = filteredPosts.slice(0, 5);

  if (loading) {
    return (
      <div className="min-h-dvh bg-[var(--color-background)] text-[var(--color-on-surface)]">
        <main>
          <BlogSkeleton />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[var(--color-background)] text-[var(--color-on-surface)]">
      <main>
        <section className="border-b border-[var(--color-outline-variant)]">
          <div className="mx-auto w-full max-w-[var(--canvas-width)] px-5 pb-10 pt-12 sm:px-8 lg:px-10 lg:pb-14 lg:pt-16">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <p className="font-body text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
                  Folio Journal
                </p>

                <h1 className="mt-3 font-display text-[44px] leading-[1.04] tracking-[-0.035em] text-[var(--color-on-surface)] sm:text-[54px] lg:text-[64px]">
                  Stories worth sitting with.
                </h1>

                <p className="mt-5 max-w-2xl font-body text-[16px] leading-7 text-[var(--color-on-surface-variant)] sm:text-[18px] sm:leading-8">
                  Notes, ideas, and perspectives published by the Folio
                  community.
                </p>
              </div>

              <label className="flex h-11 w-full max-w-sm items-center rounded-[7px] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-3.5 shadow-[var(--shadow-xs)] transition-[border-color,box-shadow] duration-[var(--motion-fast)] focus-within:border-[var(--color-primary)] focus-within:shadow-[0_0_0_3px_rgba(154,65,17,0.06)]">
                <Icon
                  name="search"
                  size={16}
                  strokeWidth={1.8}
                  className="shrink-0 text-[var(--color-on-surface-variant)]"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search stories"
                  aria-label="Search stories"
                  className="ml-2.5 min-w-0 flex-1 border-0 bg-transparent font-body text-[12px] text-[var(--color-on-surface)] outline-none placeholder:text-[var(--color-outline)]"
                />
              </label>
            </div>
          </div>
        </section>

        {error ? (
          <section className="mx-auto w-full max-w-[var(--canvas-width)] px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
            <div className="mx-auto max-w-xl border-l-2 border-[var(--color-primary)] pl-5">
              <p className="font-body text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--color-primary)]">
                Unable to load
              </p>

              <h2 className="mt-2 font-display text-[30px] leading-tight tracking-[-0.025em] text-[var(--color-on-surface)]">
                The journal is taking a moment.
              </h2>

              <p className="mt-3 font-body text-[14px] leading-6 text-[var(--color-on-surface-variant)]">
                {error}
              </p>
            </div>
          </section>
        ) : filteredPosts.length === 0 ? (
          <section className="mx-auto w-full max-w-[var(--canvas-width)] px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
            <div className="mx-auto max-w-xl text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-surface-container-low)] text-[var(--color-on-surface-variant)]">
                <Icon name="book-open" size={20} strokeWidth={1.6} />
              </div>

              <p className="mt-5 font-body text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">
                {posts.length === 0 ? "The journal is quiet" : "No matches"}
              </p>

              <h2 className="mt-2 font-display text-[30px] leading-tight tracking-[-0.025em] text-[var(--color-on-surface)]">
                {posts.length === 0
                  ? "Published stories will appear here."
                  : "Try another search."}
              </h2>

              <p className="mt-3 font-body text-[14px] leading-6 text-[var(--color-on-surface-variant)]">
                {posts.length === 0
                  ? "When a story is published from the editor, it will appear here automatically."
                  : "Search titles, excerpts, or tags to find another story."}
              </p>
            </div>
          </section>
        ) : (
          <section className="mx-auto w-full max-w-[var(--canvas-width)] px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
            <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.8fr)]">
              <div className="space-y-8">
                {filteredPosts.map((post, index) => {
                  const imageUrl = post.coverMediaId
                    ? mediaUrls[post.coverMediaId]
                    : null;

                  const authorName = authorNames[post.authorId] ?? "Author";

                  return (
                    <article
                      key={post.id}
                      className="group overflow-hidden rounded-[14px] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)] transition-[transform,box-shadow] duration-[var(--motion-normal)] hover:-translate-y-1 hover:shadow-[var(--shadow-md)]"
                    >
                      {imageUrl ? (
                        <button
                          type="button"
                          onClick={() => navigate(`/posts/${post.id}`)}
                          aria-label={`Open ${post.title}`}
                          className="!block w-full !bg-transparent !p-0 text-left"
                        >
                          <div className="flex min-h-0 w-full items-center justify-center overflow-hidden bg-[var(--color-surface-container-low)]">
                            <img
                              src={imageUrl}
                              alt={post.title}
                              loading={index === 0 ? "eager" : "lazy"}
                              decoding="async"
                              className="block max-h-[720px] max-w-full w-auto object-contain transition-transform duration-500 ease-out group-hover:scale-[1.01]"
                            />
                          </div>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => navigate(`/posts/${post.id}`)}
                          aria-label={`Open ${post.title}`}
                          className="!flex min-h-[360px] w-full items-center justify-center !bg-[var(--color-surface-container-low)] !p-0 text-left"
                        >
                          <div className="text-center">
                            <span className="font-display text-[96px] font-semibold italic leading-none text-[var(--color-outline)]/40">
                              F
                            </span>

                            <p className="mt-3 font-body text-[10px] uppercase tracking-[0.1em] text-[var(--color-on-surface-variant)]">
                              Folio Journal
                            </p>
                          </div>
                        </button>
                      )}

                      <div className="p-6 sm:p-8 lg:p-9">
                        <div className="flex items-start justify-between gap-6">
                          <div className="min-w-0">
                            <p className="font-body text-[9px] font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">
                              {index === 0 ? "Featured story" : "Folio Journal"}
                            </p>

                            {post.tags.length > 0 && (
                              <div className="mt-3 flex flex-wrap items-center gap-2">
                                {post.tags.slice(0, 3).map((tag) => (
                                  <span
                                    key={tag}
                                    className="rounded-full bg-[rgba(154,65,17,0.08)] px-2.5 py-1 font-body text-[10px] font-semibold text-[var(--color-primary)]"
                                  >
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          <span className="shrink-0 font-body text-[9px] font-semibold uppercase tracking-[0.1em] text-[var(--color-outline)]">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => navigate(`/posts/${post.id}`)}
                          className="!mt-5 !block !w-full !bg-transparent !p-0 text-left"
                        >
                          <h2 className="max-w-4xl font-display text-[32px] leading-[1.06] tracking-[-0.03em] text-[var(--color-on-surface)] transition-colors duration-[var(--motion-fast)] group-hover:text-[var(--color-primary)] sm:text-[40px] lg:text-[46px]">
                            {post.title}
                          </h2>
                        </button>

                        <p className="mt-4 max-w-3xl font-body text-[14px] leading-6 text-[var(--color-on-surface-variant)] sm:text-[15px] sm:leading-7">
                          {post.excerpt}
                        </p>

                        <div className="mt-7 flex items-end justify-between gap-5 border-t border-[var(--color-outline-variant)] pt-5">
                          <div>
                            <p className="font-body text-[9px] font-semibold uppercase tracking-[0.12em] text-[var(--color-on-surface-variant)]">
                              Written by
                            </p>

                            <p className="mt-1.5 font-body text-[12px] font-medium text-[var(--color-on-surface)]">
                              {authorName}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => navigate(`/posts/${post.id}`)}
                            aria-label={`Read ${post.title}`}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--color-outline-variant)] !bg-transparent !text-[var(--color-on-surface)] transition-[background-color,border-color,transform,color] duration-[var(--motion-fast)] hover:-translate-y-0.5 hover:!border-[var(--color-primary)] hover:!bg-[var(--color-primary)] hover:!text-white"
                          >
                            <Icon
                              name="arrow-right"
                              size={17}
                              strokeWidth={1.8}
                            />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <aside className="self-start lg:sticky lg:top-6">
                <div className="overflow-hidden rounded-[14px] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)]">
                  <div className="flex items-end justify-between gap-4 border-b border-[var(--color-outline-variant)] px-5 py-5 sm:px-6">
                    <div>
                      <p className="font-body text-[9px] font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">
                        The journal
                      </p>

                      <h2 className="mt-1.5 font-display text-[24px] leading-none tracking-[-0.025em] text-[var(--color-on-surface)]">
                        Latest stories
                      </h2>
                    </div>

                    <span className="font-body text-[10px] font-medium tabular-nums text-[var(--color-on-surface-variant)]">
                      {latestPosts.length}
                    </span>
                  </div>

                  <div className="divide-y divide-[var(--color-outline-variant)]">
                    {latestPosts.map((post, index) => (
                      <button
                        key={post.id}
                        type="button"
                        onClick={() => navigate(`/posts/${post.id}`)}
                        className="group flex w-full items-start gap-4 !bg-transparent px-5 py-5 text-left transition-colors duration-[var(--motion-fast)] hover:!bg-[var(--color-surface-container-low)] sm:px-6"
                      >
                        <span className="pt-0.5 font-display text-[17px] leading-none text-[var(--color-outline)]">
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block font-display text-[18px] leading-[1.15] tracking-[-0.02em] text-[var(--color-on-surface)] transition-colors duration-[var(--motion-fast)] group-hover:text-[var(--color-primary)]">
                            {post.title}
                          </span>

                          <span className="mt-2 block line-clamp-2 font-body text-[10px] leading-5 text-[var(--color-on-surface-variant)]">
                            {post.excerpt}
                          </span>

                          <span className="mt-2.5 block font-body text-[9px] font-medium uppercase tracking-[0.08em] text-[var(--color-on-surface-variant)]">
                            {authorNames[post.authorId] ?? "Author"}
                          </span>
                        </span>

                        <Icon
                          name="arrow-right"
                          size={14}
                          strokeWidth={1.7}
                          className="mt-0.5 shrink-0 text-[var(--color-outline)] transition-[color,transform] duration-[var(--motion-fast)] group-hover:translate-x-0.5 group-hover:text-[var(--color-primary)]"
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
    </div>
  );
}

export default Blog;
