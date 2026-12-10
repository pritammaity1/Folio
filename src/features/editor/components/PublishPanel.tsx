import Button from "../../../components/ui/Button";
import Card, { CardHeader } from "../../../components/ui/Card";
import { Icon } from "../../../components/ui/Icon/Icon";
import type { PostStatus } from "../../../types/post";

interface PublishPanelProps {
  saving: boolean;
  savingAction?: "draft" | "publish" | null;
  disabled?: boolean;
  status?: PostStatus;
  onStatusChange?: (status: PostStatus) => void;
  onSaveDraft: () => void;
  onPublish: () => void;
}

function PublishPanel({
  saving,
  savingAction = null,
  disabled = false,
  status,
  onStatusChange,
  onSaveDraft,
  onPublish,
}: PublishPanelProps) {
  const isSavingDraft = saving && savingAction !== "publish";
  const isPublishing = saving && savingAction !== "draft";

  return (
    <Card>
      <CardHeader>
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--color-primary)]">
          Publishing
        </p>
        <p className="mt-1 font-body text-[11px] text-[var(--color-on-surface-variant)]">
          Control workflow state and release.
        </p>
      </CardHeader>

      <div className="space-y-4 p-4 sm:p-5">
        {status && onStatusChange && (
          <label className="block">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--color-on-surface-variant)]">
              Workflow Status
            </span>
            <select
              value={status}
              disabled={disabled || saving}
              onChange={(e) => onStatusChange(e.target.value as PostStatus)}
              className="mt-1.5 h-9 w-full rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-background)] px-3 font-body text-[12px] font-semibold text-[var(--color-on-surface)] outline-none focus:border-[var(--color-primary)]"
            >
              <option value="draft">Draft</option>
              <option value="review">In Review</option>
              <option value="scheduled">Scheduled</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </label>
        )}

        <div className="space-y-2.5">
          <Button
            variant="outline"
            size="lg"
            loading={isSavingDraft}
            disabled={disabled || saving}
            onClick={onSaveDraft}
            className="w-full"
          >
            <Icon name="save" size={15} />
            <span>{isSavingDraft ? "Saving..." : "Save Draft"}</span>
          </Button>

          <Button
            variant="primary"
            size="lg"
            loading={isPublishing}
            disabled={disabled || saving}
            onClick={onPublish}
            className="w-full"
          >
            <Icon name="send" size={15} />
            <span>{isPublishing ? "Publishing..." : "Publish Story"}</span>
          </Button>
        </div>
      </div>
    </Card>
  );
}

export default PublishPanel;
