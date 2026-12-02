import { useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { cn } from "../../lib/cn";

interface EditorialFadeInProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

export function EditorialFadeIn({
  children,
  delay = 0,
  y = 10,
  className,
}: EditorialFadeInProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y, filter: "blur(3px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay, ease: [0.2, 0, 0, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface EditorialTextRevealProps {
  text: string;
  className?: string;
  delay?: number;
  italic?: boolean;
}

export function EditorialTextReveal({
  text,
  className,
  delay = 0,
  italic = false,
}: EditorialTextRevealProps) {
  const prefersReduced = useReducedMotion();
  const words = text.split(" ");

  if (prefersReduced) {
    return (
      <span className={cn(italic && "italic", className)}>{text}</span>
    );
  }

  return (
    <span className={cn("inline-block", italic && "italic", className)}>
      {words.map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{
            duration: 0.48,
            delay: delay + index * 0.045,
            ease: [0.2, 0, 0, 1],
          }}
          className="inline-block"
        >
          {word}
          {index < words.length - 1 ? "\u00A0" : ""}
        </motion.span>
      ))}
    </span>
  );
}

interface AnimatedPillOption<T extends string> {
  value: T;
  label: string;
  count?: number;
  className?: string;
}

interface AnimatedPillTabsProps<T extends string> {
  options: Array<AnimatedPillOption<T>>;
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  className?: string;
}

export function AnimatedPillTabs<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  className,
}: AnimatedPillTabsProps<T>) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] p-1 sm:flex-wrap sm:overflow-visible",
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === value;

        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-[var(--radius-sm)] px-2.5 font-body text-[11px] font-semibold transition-colors duration-[var(--motion-fast)] sm:h-8 sm:min-h-0 sm:px-3",
              active
                ? "text-[var(--color-on-surface)]"
                : "text-[var(--color-on-surface-variant)] hover:text-[var(--color-on-surface)]",
              option.className,
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                className="absolute inset-0 rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)]"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="truncate">{option.label}</span>
              {typeof option.count === "number" && (
                <span className="font-mono text-[10px] text-[var(--color-on-surface-variant)]">
                  {option.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

interface SlidingCounterProps {
  value: number;
  className?: string;
}

export function SlidingCounter({ value, className }: SlidingCounterProps) {
  const prefersReduced = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (prefersReduced) {
      return;
    }

    let frameId = 0;
    const start = performance.now();
    const duration = 520;
    const from = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(from + (value - from) * eased));

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value, prefersReduced]);

  return (
    <span className={cn("tabular-nums", className)}>
      {prefersReduced ? value : displayValue}
    </span>
  );
}

export function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[var(--z-sticky)] h-[2.5px] origin-left bg-[var(--color-primary)]"
    />
  );
}
