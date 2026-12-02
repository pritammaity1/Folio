import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { toast } from "react-toastify";

import ConfirmDialog from "../../../components/feedback/ConfirmDialog";
import Button from "../../../components/ui/Button";
import EmptyState from "../../../components/ui/EmptyState";
import { Icon } from "../../../components/ui/Icon/Icon";
import Skeleton from "../../../components/ui/Skeleton";
import { ReadingProgress } from "../../../components/motion/EditorialMotion";
import { useAuth } from "../../../features/auth/hooks/useAuth";
import PostStatusBadge from "../../../features/posts/components/PostStatusBadge";
import { getMediaById } from "../../../services/firebase/media";
import { deletePost, getPost } from "../../../services/firebase/posts";
import { getUserName } from "../../../services/firebase/user";
import { formatDate, getReadingTime } from "../../../utils/format";
import type { Post } from "../../../types/post";

interface PostPreviewProps {
  publicReader?: boolean;
}

interface HeadingEntry {
  id: string;
  text: string;
  level: "h2" | "h3";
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
      el.classList.add("scroll-mt-24");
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
  const [authorName, setAuthorName] = useState<string>("Editorial Author");
  const [coverImageUrl, setCoverImageUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const backHref = publicReader ? "/blog" : "/posts";
  const backLabel = publicReader ? "Back to Journal" : "Back to Stories";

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

        if (!nextPost) {
          setPost(null);
          setNotFound(true);
          setLoading(false);
          return;
        }

        setPost(nextPost);
        setCoverImageUrl(null);

        const [mediaResult, authorResult] = await Promise.allSettled([
          nextPost.coverMediaId
            ? getMediaById(nextPost.coverMediaId)
            : Promise.resolve(null),
          nextPost.authorId
            ? getUserName(nextPost.authorId)
            : Promise.resolve(null),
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
  }, [id]);

  const readingTime = useMemo(
    () => (post ? getReadingTime(post.content ?? "") : 1),
    [post],
  );

  const parsedContent = useMemo(
    () => injectHeadingAnchors(post?.content ?? ""),
    [post?.content],
  );

  const canEdit = Boolean(user && post && post.authorId === user.uid);

  async function handleCopyShareLink() {
    if (!post) return;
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

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="mt-12 h-14 w-4/5" />
        <Skeleton className="mt-5 h-6 w-3/5" />
        <Skeleton className="mt-10 aspect-[16/8] w-full rounded-[var(--radius-lg)]" />
        <div className="mx-auto mt-12 max-w-[66ch] space-y-4">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-4/5" />
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
        <Link
          to={backHref}
          className="inline-flex items-center gap-2 font-body text-[13px] font-medium text-[var(--color-on-surface-variant)] hover:text-[var(--color-primary)]"
        >
          <Icon name="arrow-left" size={15} />
          {backLabel}
        </Link>
        <EmptyState
          className="mt-8"
          icon="triangle-alert"
          title="Unable to load story"
          description={error}
        />
      </main>
    );
  }

  if (notFound || !post) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
        <Link
          to={backHref}
          className="inline-flex items-center gap-2 font-body text-[13px] font-medium text-[var(--color-on-surface-variant)] hover:text-[var(--color-primary)]"
        >
          <Icon name="arrow-left" size={15} />
          {backLabel}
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

  const showToc = parsedContent.headings.length >= 2;

  return (
    <>
      <ReadingProgress />

      <main className="bg-[var(--color-background)] text-[var(--color-on-surface)]">
        <article className="mx-auto max-w-6xl px-5 py-8 sm:px-8 lg:py-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              to={backHref}
              className="inline-flex min-h-[36px] items-center gap-2 py-1.5 font-body text-[13px] font-medium text-[var(--color-on-surface-variant)] transition-colors hover:text-[var(--color-primary)]"
            >
              <Icon name="arrow-left" size={15} />
              <span>{backLabel}</span>
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => void handleCopyShareLink()}
              >
                <Icon name={copied ? "check" : "copy"} size={13} />
                <span>{copied ? "Copied" : "Share"}</span>
              </Button>

              {canEdit && (
                <>
                  <Link to={`/posts/${post.id}/edit`}>
                    <Button variant="primary" size="sm">
                      <Icon name="pencil" size={13} />
                      <span>Edit Story</span>
                    </Button>
                  </Link>

                  <DropdownMenu.Root>
                    <DropdownMenu.Trigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label="Story actions"
                      >
                        <Icon name="more-horizontal" size={16} />
                      </Button>
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Portal>
                      <DropdownMenu.Content
                        align="end"
                        sideOffset={8}
                        className="z-[var(--z-dropdown)] w-44 rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-1.5 shadow-[var(--shadow-lg)] animate-[fadeIn_140ms_ease-out]"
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
          </div>

          <header className="mx-auto mt-10 max-w-3xl text-left sm:mt-14">
            <div className="flex flex-wrap items-center gap-3">
              {!publicReader && <PostStatusBadge status={post.status} />}

              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--color-primary)]">
                Folio Journal
              </span>

              <span className="text-[var(--color-outline)]" aria-hidden="true">
                ·
              </span>

              <span className="font-mono text-[11px] text-[var(--color-on-surface-variant)]">
                {formatDate(post.publishedAt ?? post.createdAt)}
              </span>

              <span className="text-[var(--color-outline)]" aria-hidden="true">
                ·
              </span>

              <span className="font-mono text-[11px] text-[var(--color-on-surface-variant)]">
                {readingTime} min read
              </span>
            </div>

            <h1 className="mt-5 break-words [overflow-wrap:anywhere] font-display text-[30px] font-medium leading-[1.06] tracking-[-0.035em] text-[var(--color-on-surface)] min-[375px]:text-[38px] sm:text-[52px] sm:leading-[1.04] lg:text-[62px]">
              {post.title}
            </h1>

            {post.excerpt && (
              <p className="mt-5 break-words font-display text-[18px] italic leading-relaxed text-[var(--color-on-surface-variant)] sm:text-[21px]">
                {post.excerpt}
              </p>
            )}

            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-y border-[var(--color-outline-variant)] py-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-surface-container-low)] font-display text-[15px] font-semibold text-[var(--color-primary)]">
                  {authorName.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-body text-[13px] font-semibold text-[var(--color-on-surface)]">
                    {authorName}
                  </p>
                  <p className="font-body text-[11px] text-[var(--color-on-surface-variant)]">
                    Author
                  </p>
                </div>
              </div>

              {post.tags && post.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  {post.tags.map((tag) => (
                    <Link
                      key={tag}
                      to={`/blog?q=${encodeURIComponent(tag)}`}
                      className="inline-flex min-h-[32px] max-w-full items-center truncate rounded-full border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] px-3 py-1 font-body text-[10px] font-semibold text-[var(--color-on-surface-variant)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                    >
                      #{tag}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </header>

          {coverImageUrl && (
            <figure className="mx-auto mt-10 max-w-5xl overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] shadow-[var(--shadow-sm)] sm:mt-12">
              <img
                src={coverImageUrl}
                alt={post.title}
                fetchPriority="high"
                decoding="async"
                className="block aspect-[16/9] max-h-[min(62dvh,560px)] w-full object-cover"
              />
            </figure>
          )}

          {showToc && (
            <details className="mx-auto mt-8 max-w-[66ch] rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-4 py-3 shadow-[var(--shadow-xs)] lg:hidden">
              <summary className="cursor-pointer font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">
                In this essay ({parsedContent.headings.length})
              </summary>
              <ul className="mt-3 space-y-2 border-t border-[var(--color-outline-variant)] pt-3">
                {parsedContent.headings.map((heading) => (
                  <li key={heading.id}>
                    <a
                      href={`#${heading.id}`}
                      className={`block py-0.5 font-body text-[12px] leading-snug text-[var(--color-on-surface-variant)] transition-colors hover:text-[var(--color-primary)] ${
                        heading.level === "h3" ? "pl-3 text-[11px]" : ""
                      }`}
                    >
                      {heading.text}
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          )}

          <div
            className={
              showToc
                ? "mx-auto mt-8 grid max-w-5xl gap-10 lg:mt-12 lg:grid-cols-[220px_minmax(0,1fr)]"
                : "mx-auto mt-10 max-w-[66ch] lg:mt-12"
            }
          >
            {showToc && (
              <aside className="hidden lg:block">
                <nav
                  aria-label="In this essay"
                  className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-xs)]"
                >
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">
                    In this essay
                  </p>
                  <ul className="mt-3 space-y-2">
                    {parsedContent.headings.map((heading) => (
                      <li key={heading.id}>
                        <a
                          href={`#${heading.id}`}
                          className={`block font-body text-[12px] leading-snug text-[var(--color-on-surface-variant)] transition-colors hover:text-[var(--color-primary)] ${
                            heading.level === "h3" ? "pl-3 text-[11px]" : ""
                          }`}
                        >
                          {heading.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              </aside>
            )}

            <section className="min-w-0">
              <div
                className="editorial-prose editorial-prose-reader"
                dangerouslySetInnerHTML={{ __html: parsedContent.html }}
              />
            </section>
          </div>

          <footer className="mx-auto mt-16 flex max-w-3xl flex-wrap items-center justify-between gap-4 border-t border-[var(--color-outline-variant)] pt-7 pb-8">
            <Link
              to={backHref}
              className="inline-flex min-h-[36px] items-center gap-2 py-1.5 font-body text-[13px] font-semibold text-[var(--color-on-surface-variant)] transition-colors hover:text-[var(--color-primary)]"
            >
              <Icon name="arrow-left" size={15} />
              <span>All Stories</span>
            </Link>

            {publicReader && user && (
              <Link
                to={`/posts/${post.id}`}
                className="inline-flex min-h-[36px] items-center py-1.5 font-body text-[12px] font-medium text-[var(--color-primary)] hover:underline"
              >
                Open in Studio
              </Link>
            )}
          </footer>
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
