import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import Button from "../../../components/ui/Button";
import { Icon } from "../../../components/ui/Icon/Icon";
import { AnimatedPillTabs } from "../../../components/motion/EditorialMotion";
import { useAuth } from "../../../features/auth/hooks/useAuth";
import EditorCanvas from "../../../features/editor/components/EditorCanvas";
import EditorSideBar from "../../../features/editor/components/EditorSideBar";

import {
  countWords,
  generateSlug,
  getReadingTime,
  sanitizeSlugInput,
} from "../../../features/editor/validation";

import { auth } from "../../../services/firebase/auth";
import { createPost } from "../../../services/firebase/posts";
import { registerMedia } from "../../../services/api/media";
import { useUploadThing } from "../../../services/uploadthing/client";
import { getDisplayName } from "../../../utils/format";
import { optimizeImageForUpload } from "../../../utils/imageCompression";
import { sanitizeEditorialHtml } from "../../../utils/sanitizeHtml";

type EditorStatus = "draft" | "review" | "scheduled" | "published";
type EditorMode = "write" | "split" | "preview";

function NewPost() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [coverMediaId, setCoverMediaId] = useState<string | null>(null);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savingAction, setSavingAction] = useState<"draft" | "publish" | null>(
    null,
  );
  const [mode, setMode] = useState<EditorMode>("write");
  const [hasSaved, setHasSaved] = useState(false);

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
  const isBusy = uploadingCover || isUploading || saving;
  const authorName = getDisplayName(user?.displayName, user?.email, "Editor");
  const updatedLabel = hasSaved ? "Saved just now" : "Not saved yet";
  const hasUnsavedWork =
    !hasSaved &&
    (Boolean(title.trim()) ||
      Boolean(excerpt.trim()) ||
      Boolean(content.replace(/<[^>]*>/g, "").trim()) ||
      Boolean(coverMediaId) ||
      tags.length > 0);

  function handleTitleChange(value: string) {
    setTitle(value);
    if (!slugManuallyEdited) setSlug(generateSlug(value));
    setHasSaved(false);
  }

  function handleSlugChange(value: string) {
    const sanitized = sanitizeSlugInput(value);
    setSlug(sanitized);
    setSlugManuallyEdited(sanitized.length > 0);
    setHasSaved(false);
  }

  function handleExcerptChange(value: string) {
    setExcerpt(value);
    setHasSaved(false);
  }

  function handleContentChange(value: string) {
    setContent(value);
    setHasSaved(false);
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
      setHasSaved(false);
      toast.success("Cover image uploaded.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Cover image upload failed.",
      );
    } finally {
      setUploadingCover(false);
    }
  }

  function handleSelectExistingCover(mediaId: string, url: string) {
    setCoverMediaId(mediaId);
    setCoverPreviewUrl(url);
    setHasSaved(false);
    toast.success("Cover image selected from library.");
  }

  function handleRemoveCover() {
    setCoverMediaId(null);
    setCoverPreviewUrl(null);
    setHasSaved(false);
  }

  function validateStory(targetStatus: EditorStatus) {
    if (!title.trim()) return "Write a headline first.";
    if (!generateSlug(slug)) return "Add a story slug first.";
    if (
      (targetStatus === "review" ||
        targetStatus === "scheduled" ||
        targetStatus === "published") &&
      !content.replace(/<[^>]*>/g, "").trim()
    ) {
      return "Add some story content before continuing.";
    }
    return null;
  }

  async function saveStory(targetStatus: EditorStatus) {
    if (!user) {
      toast.error("You must be signed in.");
      return;
    }

    const validationError = validateStory(targetStatus);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    const cleanSlug = generateSlug(slug);
    const cleanContent = sanitizeEditorialHtml(content);

    setSaving(true);
    setSavingAction(targetStatus === "published" ? "publish" : "draft");
    try {
      const postId = await createPost({
        title: title.trim(),
        slug: cleanSlug,
        excerpt: excerpt.trim(),
        content: cleanContent,
        coverMediaId,
        mediaIds: coverMediaId ? [coverMediaId] : [],
        authorId: user.uid,
        categoryId: null,
        tags,
        status: targetStatus,
        publishedAt: targetStatus === "published" ? new Date() : null,
      });

      setHasSaved(true);

      if (targetStatus === "draft") {
        toast.success("Draft saved successfully.");
        navigate(`/posts/${postId}`);
        return;
      }

      if (targetStatus === "published") {
        toast.success("Story published successfully.");
        navigate(`/posts/${postId}`);
        return;
      }

      toast.success("Story submitted successfully.");
      navigate(`/posts/${postId}`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to save the story.",
      );
    } finally {
      setSaving(false);
      setSavingAction(null);
    }
  }

  const shortcutHandlerRef = useRef<() => void>(() => {});

  useEffect(() => {
    shortcutHandlerRef.current = () => {
      if (!isBusy) {
        void saveStory("draft");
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
    if (!hasUnsavedWork) return;
    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedWork]);

  const livePreviewCard = (
    <article className="mx-auto w-full max-w-[780px] overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)]">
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
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
          Folio Journal · {readingTime} min read
        </p>

        <h2 className="mt-4 break-words [overflow-wrap:anywhere] font-display text-[clamp(24px,4.5vw,52px)] font-medium leading-[1.06] tracking-[-0.035em] text-[var(--color-on-surface)] sm:leading-[1.03]">
          {title || "Write your headline"}
        </h2>

        <p className="mt-4 break-words font-display text-[17px] italic leading-[1.6] text-[var(--color-on-surface-variant)] sm:text-[19px]">
          {excerpt || "Write a brief introduction for readers..."}
        </p>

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
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
            Writing Desk · ⌘S to Save
          </p>
          <h1 className="mt-1 break-words [overflow-wrap:anywhere] font-display text-[24px] leading-tight tracking-[-0.025em] text-[var(--color-on-surface)] sm:text-[28px]">
            {title.trim() || "Untitled story"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <AnimatedPillTabs
            layoutId="new-post-mode"
            value={mode}
            onChange={setMode}
            options={[
              { value: "write", label: "Write" },
              { value: "split", label: "Split", className: "hidden xl:inline-flex" },
              { value: "preview", label: "Preview" },
            ]}
          />

          <Button
            variant="outline"
            size="sm"
            loading={saving && savingAction === "draft"}
            disabled={isBusy}
            onClick={() => void saveStory("draft")}
          >
            <Icon name="save" size={14} />
            <span>Save Draft</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            loading={saving && savingAction === "publish"}
            disabled={isBusy}
            onClick={() => void saveStory("published")}
          >
            <Icon name="send" size={14} />
            <span>Publish</span>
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
            onSaveDraft={() => void saveStory("draft")}
            onPublish={() => void saveStory("published")}
            onTagsChange={(nextTags) => {
              setTags(nextTags);
              setHasSaved(false);
            }}
          />
        </div>
      )}
    </div>
  );
}

export default NewPost;
