import type { PostStatus } from "../../../types/post";
import EditorialTips from "./EditorialTips";
import PublishPanel from "./PublishPanel";
import ReadingPanel from "./ReadingPanel";
import StoryDetailsPanel from "./StoryDetailsPanel";

interface EditorSideBarProps {
  saving: boolean;
  savingAction?: "draft" | "publish" | null;
  disabled?: boolean;
  authorName: string;
  tags: string[];
  updatedLabel?: string;
  wordCount: number;
  readingTime: number;
  contentLength: number;
  hasTitle: boolean;
  hasExcerpt: boolean;
  hasCoverImage: boolean;
  status?: PostStatus;
  onStatusChange?: (status: PostStatus) => void;
  onSaveDraft: () => void;
  onPublish: () => void;
  onTagsChange: (tags: string[]) => void;
}

function EditorSideBar({
  saving,
  savingAction = null,
  disabled = false,
  authorName,
  tags,
  updatedLabel,
  wordCount,
  readingTime,
  contentLength,
  hasTitle,
  hasExcerpt,
  hasCoverImage,
  status,
  onStatusChange,
  onSaveDraft,
  onPublish,
  onTagsChange,
}: EditorSideBarProps) {
  return (
    <aside className="min-w-0">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1 xl:sticky xl:top-6 xl:max-h-[calc(100dvh-3rem)] xl:overflow-y-auto">
        <PublishPanel
          saving={saving}
          savingAction={savingAction}
          disabled={disabled}
          status={status}
          onStatusChange={onStatusChange}
          onSaveDraft={onSaveDraft}
          onPublish={onPublish}
        />

        <StoryDetailsPanel
          authorName={authorName}
          tags={tags}
          updatedLabel={updatedLabel}
          disabled={disabled}
          onTagsChange={onTagsChange}
        />

        <ReadingPanel
          wordCount={wordCount}
          readingTime={readingTime}
          contentLength={contentLength}
        />

        <EditorialTips
          wordCount={wordCount}
          hasTitle={hasTitle}
          hasExcerpt={hasExcerpt}
          hasCoverImage={hasCoverImage}
        />
      </div>
    </aside>
  );
}

export default EditorSideBar;
