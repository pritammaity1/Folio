import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Timestamp } from "firebase/firestore";
import { toast } from "react-toastify";

import ConfirmDialog from "../../../components/feedback/ConfirmDialog";
import Button from "../../../components/ui/Button";
import EmptyState from "../../../components/ui/EmptyState";
import { Icon } from "../../../components/ui/Icon/Icon";
import Skeleton from "../../../components/ui/Skeleton";
import { AnimatedPillTabs } from "../../../components/motion/EditorialMotion";
import { useAuth } from "../../../features/auth/hooks/useAuth";
import PostStatusBadge from "../../../features/posts/components/PostStatusBadge";
import EditorCanvas from "../../../features/editor/components/EditorCanvas";
import EditorSideBar from "../../../features/editor/components/EditorSideBar";

import {
  countWords,
  generateSlug,
  getReadingTime,
  sanitizeSlugInput,
} from "../../../features/editor/validation";

import { auth } from "../../../services/firebase/auth";
import { getMediaById } from "../../../services/firebase/media";
import { getPost, updatePost } from "../../../services/firebase/posts";
import { registerMedia } from "../../../services/api/media";
import { useUploadThing } from "../../../services/uploadthing/client";
import { formatDate, getDisplayName } from "../../../utils/format";
import { optimizeImageForUpload } from "../../../utils/imageCompression";
import { sanitizeEditorialHtml } from "../../../utils/sanitizeHtml";

import type { Post, PostStatus } from "../../../types/post";

type EditorMode = "write" | "split" | "preview";

function EditPost() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [post, setPost] = useState<Post | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(true);
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");

  const [coverMediaId, setCoverMediaId] = useState<string | null>(null);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);

  const [tags, setTags] = useState<string[]>([]);
  const [status, setStatus] = useState<PostStatus>("draft");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingAction, setSavingAction] = useState<"draft" | "publish" | null>(
    null,
  );
  const [uploadingCover, setUploadingCover] = useState(false);

  const [mode, setMode] = useState<EditorMode>("write");
  const [hasSaved, setHasSaved] = useState(true);
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
  const [notice, setNotice] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const [error, setError] = useState("");

  const { startUpload, isUploading } = useUploadThing("imageUploader", {
    headers: async () => {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error("You must be signed in.");
      const token = await currentUser.getIdToken();
      return { Authorization: `Bearer ${token}` };
    },
  });

  const wordCount = useMemo(() => countWords(content), [content]);
  const readingTime = useMemo(() => getReadingTime(wordCount), [wordCount]);
  const isBusy = saving || uploadingCover || isUploading;

  const authorName = getDisplayName(user?.displayName, user?.email, "Editor");

  const updatedLabel = hasSaved
    ? post
      ? `Saved ${formatDate(post.updatedAt)}`
      : "Saved"
    : "Unsaved changes";

  useEffect(() => {
    if (authLoading) return;
    let active = true;

    async function loadPost() {
      if (!id) {
        setError("This story could not be found.");
        setLoading(false);
        return;
      }

      if (!user) {
        setError("You must be signed in to edit this story.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const nextPost = await getPost(id);
        if (!active) return;

        if (!nextPost) {
          setError("This story could not be found.");
          return;
        }

        if (nextPost.authorId !== user.uid) {
          setError("You do not have permission to edit this story.");
          return;
        }

        setPost(nextPost);
        setTitle(nextPost.title);
        setSlug(nextPost.slug);
        setSlugManuallyEdited(Boolean(nextPost.slug));
        setExcerpt(nextPost.excerpt);
        setContent(nextPost.content);
        setCoverMediaId(nextPost.coverMediaId);
        setTags(nextPost.tags ?? []);
        setStatus(nextPost.status);

        if (nextPost.coverMediaId) {
          const media = await getMediaById(nextPost.coverMediaId);
          if (
            active &&
            media?.status === "active" &&
            typeof media.url === "string"
          ) {
            setCoverPreviewUrl(media.url);
          }
        }
      } catch (loadError) {
        console.error("Failed to load post for editing.", loadError);
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load this story.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadPost();
    return () => {
      active = false;
    };
  }, [id, user, authLoading]);

  function markDirty() {
    setHasSaved(false);
    setNotice(null);
  }

  function handleTitleChange(value: string) {
    setTitle(value);
    if (!slugManuallyEdited) setSlug(generateSlug(value));
    markDirty();
  }

  function handleSlugChange(value: string) {
    const sanitized = sanitizeSlugInput(value);
    setSlug(sanitized);
    setSlugManuallyEdited(sanitized.length > 0);
    markDirty();
  }

  function handleExcerptChange(value: string) {
    setExcerpt(value);
    markDirty();
  }

  function handleContentChange(value: string) {
    setContent(value);
    markDirty();
  }

  function handleStatusChange(nextStatus: PostStatus) {
    setStatus(nextStatus);
    markDirty();
  }

  function handleTagsChange(nextTags: string[]) {
    setTags(nextTags);
    markDirty();
  }

  async function uploadCover(file: File) {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      toast.error("You must be signed in.");
      return;
    }
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error("Cover image must be smaller than 8MB.");
      return;
    }

    setUploadingCover(true);
    setNotice(null);

    try {
      const optimizedFile = await optimizeImageForUpload(file);
      const uploadedFiles = await startUpload([optimizedFile]);
      if (!uploadedFiles?.length) {
        throw new Error("The upload completed without returning a file.");
      }

      const uploadedFile = uploadedFiles[0];
      const previewUrl = uploadedFile.ufsUrl ?? uploadedFile.url;
      if (!previewUrl) {
        throw new Error("Upload succeeded, but no image URL was returned.");
      }

      const media = await registerMedia({
        uploadthingKey: uploadedFile.key,
        url: previewUrl,
        fileName: uploadedFile.name,
        mimeType: optimizedFile.type || uploadedFile.type,
        size: uploadedFile.size,
      });

      setCoverMediaId(media.mediaId);
      setCoverPreviewUrl(previewUrl);
      markDirty();
      toast.success("Cover image uploaded.");
    } catch (uploadError) {
      console.error("Cover image upload failed.", uploadError);
      const errMsg =
        uploadError instanceof Error
          ? uploadError.message
          : "Cover image upload failed.";
      setNotice({ type: "error", text: errMsg });
      toast.error(errMsg);
    } finally {
      setUploadingCover(false);
    }
  }

  function handleSelectExistingCover(mediaId: string, url: string) {
    setCoverMediaId(mediaId);
    setCoverPreviewUrl(url);
    markDirty();
    toast.success("Cover image selected from library.");
  }

  function handleRemoveCover() {
    setCoverMediaId(null);
    setCoverPreviewUrl(null);
    markDirty();
  }

  async function saveStory(nextStatus = status) {
    if (!id) return;

    const currentUser = auth.currentUser;
    if (!currentUser) {
      toast.error("You must be signed in.");
      return;
    }
    if (!post) {
      toast.error("This story could not be loaded.");
      return;
    }
    if (post.authorId !== currentUser.uid) {
      toast.error("You do not have permission to edit this story.");
      return;
    }
    if (!title.trim()) {
      toast.error("Write a headline first.");
      return;
    }
    const cleanSlug = generateSlug(slug);
    if (!cleanSlug) {
      toast.error("Add a story slug first.");
      return;
    }
    if (
      ["review", "scheduled", "published"].includes(nextStatus) &&
      !content.replace(/<[^>]*>/g, "").trim()
    ) {
      toast.error("Add some story content before continuing.");
      return;
    }

    const cleanContent = sanitizeEditorialHtml(content);

    setSaving(true);
    setSavingAction(nextStatus === "published" ? "publish" : "draft");
    setNotice(null);

    try {
      await updatePost(id, {
        title: title.trim(),
        slug: cleanSlug,
        excerpt: excerpt.trim(),
        content: cleanContent,
        coverMediaId,
        mediaIds: post.mediaIds ?? [],
        categoryId: post.categoryId ?? null,
        tags,
        status: nextStatus,
        publishedAt:
          nextStatus === "published"
            ? (post.publishedAt?.toDate?.() ?? new Date())
            : null,
      });

      const savedAt = Timestamp.now();
      setPost((current) =>
        current
          ? {
              ...current,
              title: title.trim(),
              slug: cleanSlug,
              excerpt: excerpt.trim(),
              content: cleanContent,
              coverMediaId,
              tags,
              status: nextStatus,
              updatedAt: savedAt,
            }
          : current,
      );
      setSlug(cleanSlug);
      setStatus(nextStatus);

      setHasSaved(true);

      if (nextStatus === "published") {
        toast.success("Story published successfully.");
      } else if (nextStatus === "draft") {
        toast.success("Draft saved successfully.");
      } else if (nextStatus === "review") {
        toast.success("Story moved to review.");
      } else {
        toast.success("Story saved successfully.");
      }
    } catch (saveError) {
      console.error("Failed to update post.", saveError);
      const errMsg =
        saveError instanceof Error
          ? saveError.message
          : "Unable to save the story.";
      setNotice({ type: "error", text: errMsg });
      toast.error(errMsg);
    } finally {
      setSaving(false);
      setSavingAction(null);
    }
  }

  const shortcutHandlerRef = useRef<() => void>(() => {});

  useEffect(() => {
    shortcutHandlerRef.current = () => {
      if (!isBusy && post) {
        void saveStory();
      }
    };
  });

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        shortcutHandlerRef.current();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (hasSaved) return;
    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasSaved]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-full max-w-72" />
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
          <Skeleton className="h-[420px] w-full sm:h-[520px]" />
          <Skeleton className="h-[340px] w-full sm:h-[460px]" />
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <>
        <h1 className="sr-only">Edit story</h1>
        <EmptyState
          icon="triangle-alert"
          eyebrow="Editorial workspace"
          title={
            error === "You do not have permission to edit this story."
              ? "This story belongs to another author."
              : "This story isn't available."
          }
          description={error || "The story could not be loaded."}
          action={
            <Button variant="primary" onClick={() => navigate("/posts")}>
              <Icon name="arrow-left" size={14} />
              <span>Back to Stories</span>
            </Button>
          }
        />
      </>
    );
  }

  const livePreviewCard = (
    <article className="mx-auto w-full max-w-[800px] overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)]">
      {coverPreviewUrl && (
        <div className="border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)]/50 p-3 sm:p-4">
          <img
            src={coverPreviewUrl}
            alt={title}
            className="mx-auto block h-auto max-h-[min(60dvh,520px)] w-auto max-w-full rounded-[var(--radius-sm)]"
          />
        </div>
      )}

      <div className="px-4 py-6 sm:px-10 sm:py-12">
        <div className="flex flex-wrap items-center gap-2.5">
          <PostStatusBadge status={status} />
          <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--color-on-surface-variant)]">
            {readingTime} min read
          </span>
        </div>

        <h2 className="mt-5 break-words [overflow-wrap:anywhere] font-display text-[clamp(24px,4.5vw,52px)] font-medium leading-[1.06] tracking-[-0.035em] text-[var(--color-on-surface)] sm:leading-[1.03]">
          {title || "Write your headline"}
        </h2>

        {excerpt && (
          <p className="mt-4 break-words font-display text-[17px] italic leading-[1.6] text-[var(--color-on-surface-variant)] sm:text-[19px]">
            {excerpt}
          </p>
        )}

        <div className="mt-8 border-t border-[var(--color-outline-variant)] pt-7">
          <div
            className="editorial-prose editorial-prose-reader"
            dangerouslySetInnerHTML={{
              __html:
                sanitizeEditorialHtml(content) || "<p>Begin your story...</p>",
            }}
          />
        </div>

        {tags.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2 border-t border-[var(--color-outline-variant)] pt-5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] px-3 py-1 font-body text-[10px] font-semibold text-[var(--color-on-surface-variant)]"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b border-[var(--color-outline-variant)] pb-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (!hasSaved) {
                setLeaveDialogOpen(true);
              } else {
                navigate(`/posts/${post.id}`);
              }
            }}
            aria-label="Back to story"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--color-outline-variant)] bg-[var(--color-surface)] text-[var(--color-on-surface-variant)] shadow-[var(--shadow-xs)] transition-colors hover:border-[var(--color-outline)] hover:text-[var(--color-on-surface)]"
          >
            <Icon name="arrow-left" size={15} />
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
                Editing · ⌘S to Save
              </span>
              <PostStatusBadge status={status} />
              {!hasSaved && (
                <span className="rounded-full bg-[color-mix(in_srgb,var(--color-primary)_10%,transparent)] px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-[var(--color-primary)]">
                  Unsaved
                </span>
              )}
            </div>
            <h1 className="mt-1 truncate font-display text-[24px] leading-tight tracking-[-0.02em] text-[var(--color-on-surface)]">
              {title || "Untitled story"}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="mr-1 hidden font-mono text-[10px] text-[var(--color-on-surface-variant)] lg:inline">
            {updatedLabel}
          </span>

          <AnimatedPillTabs
            layoutId="edit-post-mode"
            value={mode}
            onChange={setMode}
            options={[
              { value: "write", label: "Write" },
              { value: "split", label: "Split", className: "hidden xl:inline-flex" },
              { value: "preview", label: "Preview" },
            ]}
          />

          <Button
            variant="primary"
            size="sm"
            loading={saving}
            disabled={isBusy}
            onClick={() => void saveStory()}
          >
            <Icon name="save" size={14} />
            <span>{saving ? "Saving..." : "Save Changes"}</span>
          </Button>
        </div>
      </header>

      {mode === "preview" ? (
        livePreviewCard
      ) : mode === "split" ? (
        <div className="grid items-start gap-6 xl:grid-cols-2">
          <div className="min-w-0">
            <EditorCanvas
              title={title}
              slug={slug}
              excerpt={excerpt}
              content={content}
              coverPreviewUrl={coverPreviewUrl}
              wordCount={wordCount}
              readingTime={readingTime}
              uploadingCover={uploadingCover || isUploading}
              disabled={isBusy}
              onTitleChange={handleTitleChange}
              onSlugChange={handleSlugChange}
              onExcerptChange={handleExcerptChange}
              onContentChange={handleContentChange}
              onUploadCover={(file) => void uploadCover(file)}
              onSelectExistingCover={handleSelectExistingCover}
              onRemoveCover={handleRemoveCover}
            />
          </div>
          <div className="min-w-0 xl:sticky xl:top-6">{livePreviewCard}</div>
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px] xl:gap-8">
          <div className="min-w-0">
            <EditorCanvas
              title={title}
              slug={slug}
              excerpt={excerpt}
              content={content}
              coverPreviewUrl={coverPreviewUrl}
              wordCount={wordCount}
              readingTime={readingTime}
              uploadingCover={uploadingCover || isUploading}
              disabled={isBusy}
              onTitleChange={handleTitleChange}
              onSlugChange={handleSlugChange}
              onExcerptChange={handleExcerptChange}
              onContentChange={handleContentChange}
              onUploadCover={(file) => void uploadCover(file)}
              onSelectExistingCover={handleSelectExistingCover}
              onRemoveCover={handleRemoveCover}
            />

            {notice && (
              <div
                role={notice.type === "error" ? "alert" : "status"}
                className={
                  notice.type === "error"
                    ? "mt-4 flex items-center gap-3 rounded-[var(--radius-sm)] border border-[var(--color-error)]/35 bg-[color-mix(in_srgb,var(--color-error)_6%,var(--color-surface))] px-4 py-3 shadow-[var(--shadow-xs)]"
                    : "mt-4 flex items-center gap-3 rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-4 py-3 shadow-[var(--shadow-xs)]"
                }
              >
                <Icon
                  name={notice.type === "error" ? "triangle-alert" : "check-circle"}
                  size={15}
                  className={
                    notice.type === "error"
                      ? "shrink-0 text-[var(--color-error)]"
                      : "shrink-0 text-[var(--color-primary)]"
                  }
                />
                <p className="font-body text-[12px] text-[var(--color-on-surface-variant)]">
                  {notice.text}
                </p>
              </div>
            )}
          </div>

          <EditorSideBar
            saving={saving}
            savingAction={savingAction}
            disabled={isBusy}
            authorName={authorName}
            tags={tags}
            updatedLabel={updatedLabel}
            wordCount={wordCount}
            readingTime={readingTime}
            contentLength={content.replace(/<[^>]*>/g, "").length}
            hasTitle={Boolean(title.trim())}
            hasExcerpt={Boolean(excerpt.trim())}
            hasCoverImage={Boolean(coverPreviewUrl)}
            status={status}
            onStatusChange={handleStatusChange}
            onSaveDraft={() => void saveStory("draft")}
            onPublish={() => void saveStory("published")}
            onTagsChange={handleTagsChange}
          />
        </div>
      )}
      <ConfirmDialog
        open={leaveDialogOpen}
        title="Discard unsaved changes?"
        description="You have edits that have not been saved yet. Leaving now will discard those changes."
        notice=""
        confirmLabel="Discard Changes"
        cancelLabel="Keep Editing"
        variant="primary"
        onConfirm={() => {
          setLeaveDialogOpen(false);
          navigate(`/posts/${post.id}`);
        }}
        onCancel={() => setLeaveDialogOpen(false)}
      />
    </div>
  );
}

export default EditPost;
