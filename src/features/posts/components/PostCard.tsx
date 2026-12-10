import { Link, useNavigate } from "react-router-dom";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { toast } from "react-toastify";

import { Icon } from "../../../components/ui/Icon/Icon";
import PostStatusBadge from "./PostStatusBadge";
import { formatDate, getReadingTime } from "../../../utils/format";
import type { Post } from "../../../types/post";

interface PostCardProps {
  post: Post;
  coverImageUrl?: string | null;
  authorName?: string;
  onDelete?: (post: Post) => void;
}

function PostCard({
  post,
  coverImageUrl = null,
  authorName = "",
  onDelete,
}: PostCardProps) {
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
    <article
      onClick={() => navigate(`/posts/${post.id}`)}
      className="group flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)] transition-[transform,box-shadow,border-color] duration-[var(--motion-normal)] hover:-translate-y-0.5 hover:border-[var(--color-outline)] hover:shadow-[var(--shadow-md)]"
    >
      <div>
        <div className="relative aspect-[16/9] overflow-hidden border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)]">
          {coverImageUrl ? (
            <img
              src={coverImageUrl}
              alt={post.title}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <span className="font-display text-[56px] italic text-[var(--color-outline)]/40">
                F
              </span>
            </div>
          )}

          <div className="absolute left-3 top-3">
            <PostStatusBadge status={post.status} />
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <h2 className="min-w-0 flex-1 break-words [overflow-wrap:anywhere] font-display text-[20px] leading-[1.15] tracking-[-0.02em] text-[var(--color-on-surface)] transition-colors group-hover:text-[var(--color-primary)] sm:text-[23px]">
              <Link
                to={`/posts/${post.id}`}
                onClick={(e) => e.stopPropagation()}
                className="rounded-[2px] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2"
              >
                {post.title}
              </Link>
            </h2>

            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button
                  type="button"
                  aria-label={`Actions for ${post.title}`}
                  onClick={(e) => e.stopPropagation()}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--color-on-surface-variant)] transition-colors hover:bg-[var(--color-surface-container-low)] hover:text-[var(--color-primary)] sm:h-8 sm:w-8"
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
                  className="z-[var(--z-dropdown)] w-44 max-w-[calc(100vw-2rem)] rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-1.5 shadow-[var(--shadow-lg)] animate-[fadeIn_140ms_ease-out]"
                >
                  <DropdownMenu.Item
                    onSelect={() => navigate(`/posts/${post.id}/edit`)}
                    className="flex cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 font-body text-[12px] font-medium text-[var(--color-on-surface)] outline-none hover:bg-[var(--color-surface-container-low)]"
                  >
                    <Icon name="pencil" size={13} />
                    <span>Edit Story</span>
                  </DropdownMenu.Item>

                  <DropdownMenu.Item
                    onSelect={() => navigate(`/posts/${post.id}`)}
                    className="flex cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 font-body text-[12px] font-medium text-[var(--color-on-surface)] outline-none hover:bg-[var(--color-surface-container-low)]"
                  >
                    <Icon name="eye" size={13} />
                    <span>Studio Preview</span>
                  </DropdownMenu.Item>

                  {post.status === "published" && (
                    <>
                      <DropdownMenu.Item
                        onSelect={() => navigate(`/stories/${post.id}`)}
                        className="flex cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 font-body text-[12px] font-medium text-[var(--color-on-surface)] outline-none hover:bg-[var(--color-surface-container-low)]"
                      >
                        <Icon name="external-link" size={13} />
                        <span>Open in Journal</span>
                      </DropdownMenu.Item>

                      <DropdownMenu.Item
                        onSelect={() => void handleCopyLink()}
                        className="flex cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 font-body text-[12px] font-medium text-[var(--color-on-surface)] outline-none hover:bg-[var(--color-surface-container-low)]"
                      >
                        <Icon name="copy" size={13} />
                        <span>Copy Public Link</span>
                      </DropdownMenu.Item>
                    </>
                  )}

                  {onDelete && (
                    <>
                      <DropdownMenu.Separator className="my-1 h-px bg-[var(--color-outline-variant)]" />
                      <DropdownMenu.Item
                        onSelect={() => onDelete(post)}
                        className="flex cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 font-body text-[12px] font-medium text-[var(--color-error)] outline-none hover:bg-[color-mix(in_srgb,var(--color-error)_8%,transparent)]"
                      >
                        <Icon name="trash" size={13} />
                        <span>Delete</span>
                      </DropdownMenu.Item>
                    </>
                  )}
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>

          {post.excerpt && (
            <p className="mt-2.5 line-clamp-2 font-body text-[13px] leading-6 text-[var(--color-on-surface-variant)]">
              {post.excerpt}
            </p>
          )}

          {post.tags.length > 0 && (
            <div className="mt-3.5 flex flex-wrap gap-1.5">
              {post.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="max-w-full truncate rounded-full bg-[var(--color-surface-container-low)] px-2.5 py-0.5 font-body text-[10px] font-medium text-[var(--color-on-surface-variant)]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-t border-[var(--color-outline-variant)] px-4 py-3 font-mono text-[10px] text-[var(--color-on-surface-variant)] sm:px-5 sm:py-3.5">
        <span className="min-w-0 truncate">
          {formatDate(post.updatedAt ?? post.createdAt)} ·{" "}
          {getReadingTime(post.content)}m{authorName ? ` · ${authorName}` : ""}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 font-body text-[11px] font-semibold text-[var(--color-primary)]">
          <span>Open</span>
          <Icon name="arrow-right" size={12} />
        </span>
      </div>
    </article>
  );
}

export default PostCard;
