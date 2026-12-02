import { cn } from "../../lib/cn";

export type SkeletonShape = "rect" | "circle" | "pill" | "text";

export interface SkeletonProps {
  className?: string;
  shape?: SkeletonShape;
  shimmer?: boolean;
}

const shapeClasses: Record<SkeletonShape, string> = {
  rect: "rounded-[var(--radius-sm)]",
  circle: "rounded-full",
  pill: "rounded-full",
  text: "h-3.5 rounded-[var(--radius-xs)]",
};

export function Skeleton({
  className,
  shape = "rect",
  shimmer = true,
}: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "bg-[var(--color-surface-container)]",
        shimmer ? "editorial-skeleton" : "animate-pulse",
        shapeClasses[shape],
        className,
      )}
    />
  );
}

export interface SkeletonTextProps {
  lines?: number;
  className?: string;
  lineClassName?: string;
}

export function SkeletonText({
  lines = 3,
  className,
  lineClassName,
}: SkeletonTextProps) {
  return (
    <div aria-hidden="true" className={cn("space-y-2", className)}>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          shape="text"
          className={cn(
            index === lines - 1 && lines > 1 ? "w-3/4" : "w-full",
            lineClassName,
          )}
        />
      ))}
    </div>
  );
}

export default Skeleton;
