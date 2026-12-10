import { Link, useNavigate } from "react-router-dom";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { toast } from "react-toastify";

import { Icon } from "../../../components/ui/Icon/Icon";
import PostStatusBadge from "./PostStatusBadge";
import { formatDate, getReadingTime } from "../../../utils/format";
import type { Post } from "../../../types/post";

interface PostTableProps {
  posts: Post[];
  mediaUrls?: Record<string, string>;
  onDelete?: (post: Post) => void;
}

function PostRowActions({
  post,
  onDelete,
}: {
  post: Post;
  onDelete?: (post: Post) => void;
}) {
  const navigate = useNavigate();

  async function handleCopyLink() {
    const url = `${window.location.origin}/stories/${post.id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Story link copied.");
    } catch {
      toast.error("Unable to copy link.");
    }
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label={`Actions for ${post.title}`}
          onClick={(e) => e.stopPropagation()}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--color-on-surface-variant)] transition-colors hover:bg-[var(--color-surface)] hover:text-[var(--color-primary)] sm:h-8 sm:w-8"
        >
          <Icon name="more-horizontal" size={16} />
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={6}
          collisionPadding={8}
          onClick={(e) => e.stopPropagation()}
          className="z-[var(--z-dropdown)] w-48 max-w-[calc(100vw-2rem)] rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-1.5 shadow-[var(--shadow-lg)] animate-[fadeIn_140ms_ease-out]"
        >
          <DropdownMenu.Item
            onSelect={() => navigate(`/posts/${post.id}/edit`)}
            className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 font-body text-[12px] font-medium text-[var(--color-on-surface)] outline-none hover:bg-[var(--color-surface-container-low)]"
          >
            <Icon name="pencil" size={14} />
            <span>Edit Story</span>
          </DropdownMenu.Item>

          <DropdownMenu.Item
            onSelect={() => navigate(`/posts/${post.id}`)}
            className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 font-body text-[12px] font-medium text-[var(--color-on-surface)] outline-none hover:bg-[var(--color-surface-container-low)]"
          >
            <Icon name="eye" size={14} />
            <span>Studio Preview</span>
          </DropdownMenu.Item>

          {post.status === "published" && (
            <>
              <DropdownMenu.Item
                onSelect={() => navigate(`/stories/${post.id}`)}
                className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 font-body text-[12px] font-medium text-[var(--color-on-surface)] outline-none hover:bg-[var(--color-surface-container-low)]"
              >
                <Icon name="external-link" size={14} />
                <span>Open in Journal</span>
              </DropdownMenu.Item>

              <DropdownMenu.Item
                onSelect={() => void handleCopyLink()}
                className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 font-body text-[12px] font-medium text-[var(--color-on-surface)] outline-none hover:bg-[var(--color-surface-container-low)]"
              >
                <Icon name="copy" size={14} />
                <span>Copy Public Link</span>
              </DropdownMenu.Item>
            </>
          )}

          {onDelete && (
            <>
              <DropdownMenu.Separator className="my-1 h-px bg-[var(--color-outline-variant)]" />
              <DropdownMenu.Item
                onSelect={() => onDelete(post)}
                className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 font-body text-[12px] font-medium text-[var(--color-error)] outline-none hover:bg-[color-mix(in_srgb,var(--color-error)_8%,transparent)]"
              >
                <Icon name="trash" size={14} />
                <span>Delete</span>
              </DropdownMenu.Item>
            </>
          )}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

function PostTable({ posts, mediaUrls = {}, onDelete }: PostTableProps) {
  const navigate = useNavigate();

  return (
    <section className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)]">
      <div className="hidden md:block">
        <div className="grid grid-cols-[minmax(0,1.7fr)_120px_130px_48px] items-center border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)]/50 px-5 py-3 xl:grid-cols-[minmax(0,1.9fr)_140px_150px_52px]">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--color-on-surface-variant)]">
            Story
          </span>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--color-on-surface-variant)]">
            Status
          </span>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--color-on-surface-variant)]">
            Updated
          </span>
          <span className="sr-only">Actions</span>
        </div>

        <div className="divide-y divide-[var(--color-outline-variant)]">
          {posts.map((post) => {
            const coverImageUrl = post.coverMediaId
              ? mediaUrls[post.coverMediaId]
              : undefined;

            return (
              <article
                key={post.id}
                className="group grid cursor-pointer grid-cols-[minmax(0,1.7fr)_120px_130px_48px] items-center px-5 py-4 transition-colors duration-[var(--motion-fast)] hover:bg-[var(--color-surface-container-low)] xl:grid-cols-[minmax(0,1.9fr)_140px_150px_52px]"
                onClick={() => navigate(`/posts/${post.id}`)}
              >
                <div className="flex min-w-0 items-center gap-3.5 pr-4 xl:gap-4 xl:pr-6">
                  <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)]">
                    {coverImageUrl ? (
                      <img
                        src={coverImageUrl}
                        alt={post.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <span className="font-display text-[24px] italic text-[var(--color-outline)]">
                          F
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-display text-[18px] leading-snug tracking-[-0.015em] text-[var(--color-on-surface)] transition-colors group-hover:text-[var(--color-primary)] xl:text-[19px]">
                      <Link
                        to={`/posts/${post.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="rounded-[2px] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2"
                      >
                        {post.title}
                      </Link>
                    </h3>

                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 overflow-hidden font-mono text-[10px] text-[var(--color-on-surface-variant)]">
                      <span className="shrink-0">
                        {getReadingTime(post.content)} min read
                      </span>
                      {post.slug && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="max-w-[140px] truncate">
                            /{post.slug}
                          </span>
                        </>
                      )}
                      {post.tags.length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="max-w-[110px] truncate text-[var(--color-primary)]">
                            #{post.tags[0]}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <PostStatusBadge status={post.status} />
                </div>

                <div>
                  <p className="font-mono text-[11px] font-medium text-[var(--color-on-surface)]">
                    {formatDate(post.updatedAt ?? post.createdAt)}
                  </p>
                  <p className="mt-0.5 font-body text-[10px] text-[var(--color-on-surface-variant)]">
                    Last edited
                  </p>
                </div>

                <div className="flex justify-end">
                  <PostRowActions post={post} onDelete={onDelete} />
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Mobile Rows */}
      <div className="divide-y divide-[var(--color-outline-variant)] md:hidden">
        {posts.map((post) => {
          const coverImageUrl = post.coverMediaId
            ? mediaUrls[post.coverMediaId]
            : undefined;

          return (
            <article
              key={post.id}
              className="group cursor-pointer p-3.5 transition-colors hover:bg-[var(--color-surface-container-low)] sm:p-4"
              onClick={() => navigate(`/posts/${post.id}`)}
            >
              <div className="flex gap-3 sm:gap-3.5">
                <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] sm:h-20 sm:w-24">
                  {coverImageUrl ? (
                    <img
                      src={coverImageUrl}
                      alt={post.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <span className="font-display text-[24px] italic text-[var(--color-outline)] sm:text-[28px]">
                        F
                      </span>
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="min-w-0 flex-1 line-clamp-2 break-words [overflow-wrap:anywhere] font-display text-[17px] leading-snug text-[var(--color-on-surface)] sm:text-[18px]">
                      <Link
                        to={`/posts/${post.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="rounded-[2px] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2"
                      >
                        {post.title}
                      </Link>
                    </h3>
                    <PostRowActions post={post} onDelete={onDelete} />
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <PostStatusBadge status={post.status} />
                    <span className="font-mono text-[10px] text-[var(--color-on-surface-variant)]">
                      {formatDate(post.updatedAt ?? post.createdAt)} ·{" "}
                      {getReadingTime(post.content)} min
                    </span>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default PostTable;
