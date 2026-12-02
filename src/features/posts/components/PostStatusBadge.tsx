import Badge, { type BadgeVariant } from "../../../components/ui/Badge";
import type { PostStatus } from "../../../types/post";

interface PostStatusBadgeProps {
  status: PostStatus;
}

const statusConfig: Record<
  PostStatus,
  { label: string; variant: BadgeVariant }
> = {
  published: { label: "Published", variant: "success" },
  draft: { label: "Draft", variant: "default" },
  review: { label: "In Review", variant: "primary" },
  scheduled: { label: "Scheduled", variant: "secondary" },
  archived: { label: "Archived", variant: "default" },
};

function PostStatusBadge({ status }: PostStatusBadgeProps) {
  const { label, variant } = statusConfig[status];
  return (
    <Badge variant={variant} dot>
      {label}
    </Badge>
  );
}

export default PostStatusBadge;
