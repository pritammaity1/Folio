import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { toast } from "react-toastify";

import ConfirmDialog from "../../../components/feedback/ConfirmDialog";
import Button from "../../../components/ui/Button";
import EmptyState from "../../../components/ui/EmptyState";
import { Icon } from "../../../components/ui/Icon/Icon";
import Skeleton from "../../../components/ui/Skeleton";
import { useAuth } from "../../../features/auth/hooks/useAuth";
import PostStatusBadge from "../../../features/posts/components/PostStatusBadge";
import { getMediaById } from "../../../services/firebase/media";
import {
  deletePost,
  getPost,
  getRecentPublishedPosts,
} from "../../../services/firebase/posts";
import { getUserName } from "../../../services/firebase/user";
import { formatDate, getInitials, getReadingTime } from "../../../utils/format";
import { sanitizeEditorialHtml } from "../../../utils/sanitizeHtml";
import { cn } from "../../../lib/cn";
import type { Post } from "../../../types/post";

interface PostPreviewProps {
  publicReader?: boolean;
}

interface HeadingEntry {
  id: string;
  text: string;
  level: "h2" | "h3";
}

type CoverOrientation = "landscape" | "portrait";
type ProseScale = "sm" | "md" | "lg";

const proseScaleClasses: Record<ProseScale, string> = {
  sm: "!text-[1rem] !leading-[1.75]",
  md: "",
  lg: "!text-[clamp(1.25rem,1.1rem+0.4vw,1.375rem)] !leading-[1.86]",
};

function getPlainWordCount(html: string): number {
  const plainText = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  return plainText ? plainText.split(" ").length : 0;
}

function injectHeadingAnchors(html: string): {
  html: string;
  headings: HeadingEntry[];
} {
  if (typeof DOMParser === "undefined" || !html) {
    return { html, headings: [] };
  }

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");
    const headings: HeadingEntry[] = [];
    const elements = doc.body.querySelectorAll("h2, h3");

    elements.forEach((el, index) => {
      const text = el.textContent?.trim();
      if (!text) return;
      const slug = text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const id = `${slug || "section"}-${index + 1}`;
      el.setAttribute("id", id);
      el.classList.add("scroll-mt-6");
      headings.push({
        id,
        text,
        level: el.tagName.toLowerCase() === "h3" ? "h3" : "h2",
      });
    });

    return { html: doc.body.innerHTML, headings };
  } catch {
    return { html, headings: [] };
  }
}

function PostPreview({ publicReader = false }: PostPreviewProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [post, setPost] = useState<Post | null>(null);
  const [authorName, setAuthorName] = useState<string>("Author");
  const [coverImageUrl, setCoverImageUrl] = useState<string | null>(null);
  const [coverLoaded, setCoverLoaded] = useState(false);
  const [coverOrientation, setCoverOrientation] =
    useState<CoverOrientation>("landscape");
  const coverImgRef = useRef<HTMLImageElement | null>(null);
  const scrollPaneRef = useRef<HTMLDivElement | null>(null);

  const [nextPosts, setNextPosts] = useState<Post[]>([]);
  const [proseScale, setProseScale] = useState<ProseScale>("md");
  const [readProgress, setReadProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const backHref = publicReader ? "/blog" : "/posts";
  const backLabel = publicReader ? "Journal" : "Stories";

  useEffect(() => {
    let cancelled = false;

    async function loadPost() {
      if (!id) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        setNotFound(false);

        const nextPost = await getPost(id);
        if (cancelled) return;

        if (!nextPost || (publicReader && nextPost.status !== "published")) {
          setPost(null);
          setNotFound(true);
          setLoading(false);
          return;
        }

        setPost(nextPost);
        setAuthorName(nextPost.authorName?.trim() || "Author");
        setCoverImageUrl(null);
        setCoverLoaded(false);
        setCoverOrientation("landscape");
        setReadProgress(0);
        if (scrollPaneRef.current) {
          scrollPaneRef.current.scrollTop = 0;
        }

        const [mediaResult, authorResult, publishedResult] =
          await Promise.allSettled([
            nextPost.coverMediaId
              ? getMediaById(nextPost.coverMediaId)
              : Promise.resolve(null),
            nextPost.authorId
              ? getUserName(nextPost.authorId)
              : Promise.resolve(null),
            getRecentPublishedPosts(3),
          ]);

        if (cancelled) return;

        if (
          mediaResult.status === "fulfilled" &&
          mediaResult.value &&
          mediaResult.value.status === "active" &&
          mediaResult.value.url
        ) {
          setCoverImageUrl(mediaResult.value.url);
        }

        if (authorResult.status === "fulfilled" && authorResult.value) {
          setAuthorName(authorResult.value);
        }

        if (publishedResult.status === "fulfilled") {
          setNextPosts(
            publishedResult.value
              .filter((item) => item.id !== nextPost.id)
              .slice(0, 2),
          );
        }

        setLoading(false);
      } catch (loadError) {
        if (cancelled) return;
        console.error("Failed to load post:", loadError);
        setPost(null);
        setError("Unable to load this story.");
        setLoading(false);
      }
    }

    void loadPost();
    return () => {
      cancelled = true;
    };
  }, [id, publicReader, retryTick]);

  useEffect(() => {
    const img = coverImgRef.current;
    if (!coverImageUrl || !img) {
      return;
    }

    if (img.complete && img.naturalWidth > 0) {
      setCoverOrientation(
        img.naturalHeight > img.naturalWidth ? "portrait" : "landscape",
      );
      setCoverLoaded(true);
    }
  }, [coverImageUrl]);

  function handleCoverLoad(img: HTMLImageElement) {
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      setCoverOrientation(
        img.naturalHeight > img.naturalWidth ? "portrait" : "landscape",
      );
    }
    setCoverLoaded(true);
  }

  function handleScrollPane() {
    const el = scrollPaneRef.current;
    if (!el) return;
    if (window.innerWidth < 1024) {
      const studioMain = el.closest("main");
      if (studioMain && studioMain.scrollHeight > studioMain.clientHeight + 4) {
        const maxMainScroll = studioMain.scrollHeight - studioMain.clientHeight;
        setReadProgress(
          Math.min(100, Math.round((studioMain.scrollTop / maxMainScroll) * 100)),
        );
        return;
      }
      const maxWindowScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      if (maxWindowScroll <= 4) {
        setReadProgress(100);
        return;
      }
      setReadProgress(
        Math.min(100, Math.round((window.scrollY / maxWindowScroll) * 100)),
      );
      return;
    }
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 4) {
      setReadProgress(100);
      return;
    }
    setReadProgress(Math.min(100, Math.round((el.scrollTop / maxScroll) * 100)));
  }

  useEffect(() => {
    const el = scrollPaneRef.current;
    const studioMain = el?.closest("main");

    const updateProgress = () => {
      const currentEl = scrollPaneRef.current;
      if (!currentEl) return;
      if (window.innerWidth < 1024) {
        if (studioMain && studioMain.scrollHeight > studioMain.clientHeight + 4) {
          const maxMainScroll = studioMain.scrollHeight - studioMain.clientHeight;
          setReadProgress(
            Math.min(100, Math.round((studioMain.scrollTop / maxMainScroll) * 100)),
          );
          return;
        }
        const maxWindowScroll =
          document.documentElement.scrollHeight - window.innerHeight;
        setReadProgress(
          maxWindowScroll <= 4
            ? 100
            : Math.min(
                100,
                Math.round((window.scrollY / maxWindowScroll) * 100),
              ),
        );
        return;
      }
      const maxScroll = currentEl.scrollHeight - currentEl.clientHeight;
      setReadProgress(
        maxScroll <= 4
          ? 100
          : Math.min(100, Math.round((currentEl.scrollTop / maxScroll) * 100)),
      );
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });
    studioMain?.addEventListener("scroll", updateProgress, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
      studioMain?.removeEventListener("scroll", updateProgress);
    };
  }, [post?.id, proseScale]);

  const wordCount = useMemo(
    () => (post ? getPlainWordCount(post.content ?? "") : 0),
    [post],
  );

  const readingTime = useMemo(
    () => (post ? getReadingTime(post.content ?? "") : 1),
    [post],
  );

  const parsedContent = useMemo(
    () => injectHeadingAnchors(sanitizeEditorialHtml(post?.content ?? "")),
    [post?.content],
  );

  const canEdit = Boolean(user && post && post.authorId === user.uid);

  async function handleCopyShareLink() {
    if (!post) return;
    if (post.status !== "published") {
      toast.info("Publish this story first to share its public link.");
      return;
    }
    const url = `${window.location.origin}/stories/${post.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Story link copied to clipboard.");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Unable to copy story link.");
    }
  }

  async function handleDelete() {
    if (!post || !user || post.authorId !== user.uid) {
      toast.error("Only the owner of this story can delete it.");
      setDeleteDialogOpen(false);
      return;
    }

    try {
      setDeleting(true);
      await deletePost(post.id);
      toast.success("Story deleted successfully.");
      setDeleteDialogOpen(false);
      navigate("/posts", { replace: true });
    } catch (deleteError) {
      console.error("Failed to delete post:", deleteError);
      toast.error(
        deleteError instanceof Error
          ? deleteError.message
          : "Failed to delete the story.",
      );
      setDeleting(false);
    }
  }

  function jumpToSection(sectionId: string) {
    const container = scrollPaneRef.current;
    const target = document.getElementById(sectionId);
    if (!target) return;
    if (window.innerWidth >= 1024 && container && container.contains(target)) {
      const top =
        container.scrollTop +
        (target.getBoundingClientRect().top -
          container.getBoundingClientRect().top) -
        20;
      container.scrollTo({
        top: Math.max(0, top),
        behavior: "smooth",
      });
      return;
    }
    target.scrollIntoView({ behavior: "smooth" });
  }

  const wrapperHeightClass = publicReader
    ? "flex-1 min-h-0 lg:overflow-hidden"
    : "lg:h-[calc(100dvh-var(--header-height)-4.5rem)] lg:overflow-hidden";

  if (loading) {
    return (
      <main
        className={cn(
          "flex flex-col bg-[var(--color-background)] text-[var(--color-on-surface)]",
          wrapperHeightClass,
        )}
      >
        <div
          className={cn(
            "mx-auto flex w-full max-w-[1440px] flex-1 min-h-0 flex-col",
            publicReader
              ? "px-4 py-4 sm:px-8 sm:py-5 lg:px-12"
              : "pb-2",
          )}
        >
          <Skeleton className="h-8 w-full rounded-[2px]" />
          <div className="mt-6 grid flex-1 min-h-0 gap-8 lg:grid-cols-[minmax(300px,0.82fr)_minmax(0,1.18fr)] lg:gap-12">
            <div className="flex flex-col gap-5">
              <Skeleton className="min-h-[260px] flex-1 rounded-[2px]" />
              <Skeleton className="h-10 w-4/5 rounded-[2px]" />
              <Skeleton className="h-5 w-2/3 rounded-[2px]" />
            </div>
            <div className="flex flex-col gap-4">
              <Skeleton className="h-6 w-48 rounded-[2px]" />
              <Skeleton className="min-h-[320px] flex-1 rounded-[2px]" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto max-w-4xl px-5 py-14 sm:px-8">
        <Link
          to={backHref}
          className="inline-flex min-h-[36px] items-center gap-2 py-1.5 font-body text-[13px] font-medium text-[var(--color-on-surface-variant)] hover:text-[var(--color-primary)]"
        >
          <Icon name="arrow-left" size={15} />
          Back to {backLabel}
        </Link>
        <EmptyState
          className="mt-8"
          icon="triangle-alert"
          title="Unable to load story"
          description={error}
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => setRetryTick((tick) => tick + 1)}
            >
              Try again
            </Button>
          }
        />
      </main>
    );
  }

  if (notFound || !post) {
    return (
      <main className="mx-auto max-w-4xl px-5 py-14 sm:px-8">
        <Link
          to={backHref}
          className="inline-flex min-h-[36px] items-center gap-2 py-1.5 font-body text-[13px] font-medium text-[var(--color-on-surface-variant)] hover:text-[var(--color-primary)]"
        >
          <Icon name="arrow-left" size={15} />
          Back to {backLabel}
        </Link>
        <EmptyState
          className="mt-8"
          icon="book-open"
          title="Story not found"
          description="This story may have been removed or is no longer available."
        />
      </main>
    );
  }

  const publishedDateLabel = formatDate(post.publishedAt ?? post.createdAt);
  const hasHeadings = parsedContent.headings.length > 0;
  const upNextPost = nextPosts[0];

  return (
    <>
      <main
        className={cn(
          "flex w-full min-w-0 flex-col bg-[var(--color-background)] text-[var(--color-on-surface)]",
          wrapperHeightClass,
        )}
      >
        <article
          className={cn(
            "mx-auto flex w-full min-w-0 max-w-[1440px] flex-1 flex-col lg:min-h-0",
            publicReader
              ? "px-4 py-4 sm:px-8 sm:py-5 lg:px-12 lg:py-5"
              : "pb-1",
          )}
        >
          {/* Open Masthead Utility Rule */}
          <header className="flex min-w-0 shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-2.5 border-b border-[var(--color-outline-variant)]/70 pb-3">
            <div className="flex min-w-0 flex-wrap items-center gap-2.5 sm:gap-3">
              <Link
                to={backHref}
                className="group inline-flex min-h-[32px] items-center gap-1.5 font-body text-[13px] font-medium text-[var(--color-on-surface-variant)] transition-colors hover:text-[var(--color-primary)]"
              >
                <Icon
                  name="arrow-left"
                  size={14}
                  className="transition-transform duration-[var(--motion-fast)] group-hover:-translate-x-0.5"
                />
                <span>{backLabel}</span>
              </Link>

              <span
                aria-hidden="true"
                className={cn(
                  "h-3.5 w-px bg-[var(--color-outline-variant)]",
                  publicReader && "hidden sm:block",
                )}
              />

              {!publicReader && <PostStatusBadge status={post.status} />}

              <div className="hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--color-on-surface-variant)] sm:flex">
                <span className="font-semibold text-[var(--color-primary)]">
                  Folio Journal
                </span>
                <span aria-hidden="true">·</span>
                <span>{publishedDateLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{readingTime} min read</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              {/* Unboxed Typography Scale Switcher */}
              <div
                aria-label="Typography size"
                className="inline-flex items-center gap-2.5"
              >
                {(["sm", "md", "lg"] as ProseScale[]).map((size) => {
                  const active = proseScale === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setProseScale(size)}
                      aria-pressed={active}
                      className={cn(
                        "relative py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.04em] transition-colors",
                        active
                          ? "text-[var(--color-primary)]"
                          : "text-[var(--color-on-surface-variant)] hover:text-[var(--color-on-surface)]",
                      )}
                    >
                      <span>{size === "sm" ? "A-" : size === "md" ? "A" : "A+"}</span>
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[var(--color-primary)]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <span
                aria-hidden="true"
                className="h-3.5 w-px bg-[var(--color-outline-variant)]"
              />

              <button
                type="button"
                onClick={() => void handleCopyShareLink()}
                className="inline-flex min-h-[32px] items-center gap-1.5 font-body text-[12px] font-medium text-[var(--color-on-surface-variant)] transition-colors hover:text-[var(--color-primary)]"
              >
                <Icon name={copied ? "check" : "copy"} size={13} />
                <span>{copied ? "Copied" : "Share"}</span>
              </button>

              {canEdit && (
                <>
                  <Link to={`/posts/${post.id}/edit`}>
                    <Button variant="primary" size="sm">
                      <Icon name="pencil" size={13} />
                      <span>Edit</span>
                    </Button>
                  </Link>

                  <DropdownMenu.Root>
                    <DropdownMenu.Trigger asChild>
                      <button
                        type="button"
                        aria-label="Story actions"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--color-on-surface-variant)] transition-colors hover:bg-[var(--color-surface-container-low)] hover:text-[var(--color-on-surface)]"
                      >
                        <Icon name="more-horizontal" size={16} />
                      </button>
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Portal>
                      <DropdownMenu.Content
                        align="end"
                        sideOffset={8}
                        collisionPadding={8}
                        className="z-[var(--z-dropdown)] w-44 max-w-[calc(100vw-2rem)] rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-1.5 shadow-[var(--shadow-lg)] animate-[fadeIn_140ms_ease-out]"
                      >
                        <DropdownMenu.Item
                          onSelect={() => setDeleteDialogOpen(true)}
                          className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 font-body text-[12px] font-semibold text-[var(--color-error)] outline-none hover:bg-[color-mix(in_srgb,var(--color-error)_8%,transparent)]"
                        >
                          <Icon name="trash" size={14} />
                          <span>Delete Story</span>
                        </DropdownMenu.Item>
                      </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                  </DropdownMenu.Root>
                </>
              )}
            </div>
          </header>

          {/* Open Two-Page Broadsheet Spread (Cardless) */}
          <div className="mt-5 grid min-w-0 flex-1 grid-cols-1 gap-8 lg:min-h-0 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-0">
            {/* Left Folio: Borderless Artwork Print + Title + Author Colophon */}
            <section className="editorial-scroller flex w-full min-w-0 flex-col justify-between lg:min-h-0 lg:overflow-y-auto lg:border-r lg:border-[var(--color-outline-variant)]/70 lg:pr-9 xl:pr-12">
              {coverImageUrl ? (
                <div
                  className={cn(
                    "relative flex w-full min-w-0 items-center justify-center overflow-hidden py-1 lg:min-h-0 lg:flex-1 lg:justify-start",
                    !coverLoaded && "min-h-[220px]",
                  )}
                >
                  {!coverLoaded && (
                    <Skeleton className="absolute inset-0 rounded-[2px]" />
                  )}
                  <img
                    ref={coverImgRef}
                    src={coverImageUrl}
                    alt={post.title}
                    fetchPriority="high"
                    decoding="async"
                    onLoad={(event) => handleCoverLoad(event.currentTarget)}
                    onError={() => setCoverLoaded(true)}
                    className={cn(
                      "block h-auto w-auto max-h-[42dvh] max-w-full rounded-[2px] border border-[var(--color-outline-variant)]/35 shadow-[var(--shadow-lg)] transition-opacity duration-300 sm:max-h-[48dvh] lg:max-h-full",
                      coverLoaded ? "opacity-100" : "opacity-0",
                    )}
                  />
                </div>
              ) : (
                <div className="flex min-h-[180px] flex-1 flex-col items-start justify-center border-y border-[var(--color-outline-variant)]/50 py-8 lg:min-h-0">
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--color-primary)]">
                    Editorial Edition
                  </span>
                  <span className="mt-3 font-display text-[88px] italic leading-none text-[var(--color-on-surface)]/20">
                    F
                  </span>
                  <p className="mt-2 font-display text-[15px] italic text-[var(--color-on-surface-variant)]">
                    Published as pure text without cover artwork.
                  </p>
                </div>
              )}

              {/* Title + Standfirst + Clean Hairline Byline */}
              <div className="shrink-0 pt-5 lg:pt-6">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--color-on-surface-variant)] sm:hidden">
                  <span className="font-semibold text-[var(--color-primary)]">
                    Folio Journal
                  </span>
                  <span>·</span>
                  <span>{publishedDateLabel}</span>
                  <span>·</span>
                  <span>{readingTime} min</span>
                </div>

                <h1 className="mt-1.5 break-words [overflow-wrap:anywhere] [text-wrap:balance] font-display text-[clamp(1.75rem,1.2rem+2vw,2.625rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[var(--color-on-surface)] sm:mt-0">
                  {post.title}
                </h1>

                {post.excerpt && (
                  <p className="mt-2.5 line-clamp-2 break-words [text-wrap:pretty] font-display text-[1rem] italic leading-relaxed text-[var(--color-on-surface-variant)] sm:text-[1.125rem]">
                    {post.excerpt}
                  </p>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 border-t border-[var(--color-outline-variant)]/60 pt-3.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] font-display text-[12px] font-semibold text-[var(--color-on-primary)]">
                      {getInitials(authorName)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-body text-[12px] font-semibold tracking-[0.01em] text-[var(--color-on-surface)]">
                        {authorName}
                      </p>
                      <p className="font-mono text-[10px] tracking-[0.04em] text-[var(--color-on-surface-variant)]">
                        {wordCount.toLocaleString()} words · {readingTime} min
                        {coverImageUrl && coverLoaded ? ` · ${coverOrientation}` : ""}
                      </p>
                    </div>
                  </div>

                  {post.tags && post.tags.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      {post.tags.slice(0, 3).map((tag) => (
                        <Link
                          key={tag}
                          to={`/blog?q=${encodeURIComponent(tag)}`}
                          className="group font-mono text-[10px] tracking-[0.04em] text-[var(--color-on-surface-variant)] transition-colors hover:text-[var(--color-primary)]"
                        >
                          <span className="editorial-underline-link">#{tag}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Right Folio: Open Scrollable Manuscript Column (No Card Borders) */}
            <section className="flex w-full min-w-0 flex-col lg:min-h-0 lg:pl-9 xl:pl-14">
              {/* Open Sub-Header & Hairline Progress Rule */}
              <div className="min-w-0 shrink-0">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)]" />
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-on-surface)]">
                      Manuscript
                    </span>
                    {hasHeadings && (
                      <span className="font-mono text-[10px] text-[var(--color-on-surface-variant)]">
                        · {parsedContent.headings.length}{" "}
                        {parsedContent.headings.length === 1 ? "section" : "sections"}
                      </span>
                    )}
                  </div>

                  <span className="font-mono text-[10px] tabular-nums tracking-[0.06em] text-[var(--color-on-surface-variant)]">
                    {readProgress}% read
                  </span>
                </div>

                {hasHeadings && (
                  <nav
                    aria-label="Story sections"
                    className="mt-2.5 flex max-w-full flex-wrap items-center gap-x-4 gap-y-1.5 pb-1 sm:flex-nowrap sm:gap-x-5 sm:overflow-x-auto [scrollbar-width:none]"
                  >
                    {parsedContent.headings.map((heading, index) => (
                      <button
                        key={heading.id}
                        type="button"
                        onClick={() => jumpToSection(heading.id)}
                        className="group inline-flex shrink-0 items-baseline gap-1.5 text-left font-body text-[12px] text-[var(--color-on-surface-variant)] transition-colors hover:text-[var(--color-primary)] sm:whitespace-nowrap"
                      >
                        <span className="font-mono text-[9px] tracking-[0.06em] text-[var(--color-primary)]">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="editorial-underline-link">
                          {heading.text}
                        </span>
                      </button>
                    ))}
                  </nav>
                )}

                {/* Hairline divider that doubles as reading progress */}
                <div className="relative mt-2.5 h-px w-full bg-[var(--color-outline-variant)]/70">
                  <div
                    className="absolute inset-y-[-0.5px] left-0 h-[2px] bg-[var(--color-primary)] transition-[width] duration-150"
                    style={{ width: `${readProgress}%` }}
                  />
                </div>
              </div>

              {/* Unboxed Scrollable Essay Body */}
              <div
                ref={scrollPaneRef}
                onScroll={handleScrollPane}
                className="editorial-scroller min-w-0 lg:min-h-0 lg:flex-1 lg:pr-4"
              >
                <div className="flex min-w-0 flex-col justify-between py-6 sm:py-7 lg:min-h-full">
                  <div
                    className={cn(
                      "editorial-prose editorial-prose-reader w-full min-w-0 max-w-[65ch]",
                      proseScaleClasses[proseScale],
                    )}
                    dangerouslySetInnerHTML={{ __html: parsedContent.html }}
                  />

                  {/* Quiet Unboxed Colophon */}
                  <div className="mt-10 border-t border-[var(--color-outline-variant)]/60 pt-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] tracking-[0.06em] text-[var(--color-on-surface-variant)]">
                      <span>
                        Published in Folio · {publishedDateLabel} ·{" "}
                        {wordCount.toLocaleString()} words
                      </span>
                      <span className="font-display text-[13px] italic tracking-normal text-[var(--color-primary)]">
                        Fin.
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Open Bottom Up-Next Strip */}
              <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[var(--color-outline-variant)]/70 pt-3">
                {upNextPost ? (
                  <Link
                    to={`/stories/${upNextPost.id}`}
                    className="group flex min-w-0 flex-1 items-center gap-2.5 font-body text-[12px]"
                  >
                    <span className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--color-primary)]">
                      Up next
                    </span>
                    <span className="truncate font-medium text-[var(--color-on-surface)] transition-colors group-hover:text-[var(--color-primary)]">
                      {upNextPost.title}
                    </span>
                    <Icon
                      name="arrow-right"
                      size={13}
                      className="shrink-0 text-[var(--color-on-surface-variant)] transition-transform duration-[var(--motion-fast)] group-hover:translate-x-0.5 group-hover:text-[var(--color-primary)]"
                    />
                  </Link>
                ) : (
                  <Link
                    to="/blog"
                    className="group inline-flex items-center gap-1.5 font-body text-[12px] font-medium text-[var(--color-on-surface-variant)] transition-colors hover:text-[var(--color-primary)]"
                  >
                    <Icon name="book-open" size={13} />
                    <span className="editorial-underline-link">
                      Explore all stories
                    </span>
                  </Link>
                )}

                <div className="flex shrink-0 items-center gap-3">
                  {publicReader && user ? (
                    <Link
                      to={`/posts/${post.id}`}
                      className="group font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--color-primary)]"
                    >
                      <span className="editorial-underline-link">
                        Open in Studio
                      </span>
                    </Link>
                  ) : (
                    <Link
                      to={user ? "/posts/new" : "/signup"}
                      className="group font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--color-primary)]"
                    >
                      <span className="editorial-underline-link">
                        Write on Folio
                      </span>
                    </Link>
                  )}
                </div>
              </footer>
            </section>
          </div>
        </article>
      </main>

      <ConfirmDialog
        open={deleteDialogOpen}
        title="Delete this story?"
        description="This will permanently delete the story and clean up any unused media associated with it."
        itemName={post.title}
        confirmLabel="Delete Story"
        loading={deleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => {
          if (!deleting) setDeleteDialogOpen(false);
        }}
      />
    </>
  );
}

export default PostPreview;
