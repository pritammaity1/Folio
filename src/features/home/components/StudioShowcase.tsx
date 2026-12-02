import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Icon } from "../../../components/ui/Icon/Icon";
import {
  AnimatedPillTabs,
  EditorialFadeIn,
} from "../../../components/motion/EditorialMotion";
import { useTheme } from "../../../hooks/useTheme";
import { cn } from "../../../lib/cn";

type ShowcaseTab = "editor" | "journal" | "analytics";

export function StudioShowcase() {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>("editor");
  const { resolvedTheme, toggleTheme } = useTheme();

  return (
    <section className="border-t border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)]/45">
      <div className="mx-auto max-w-[var(--canvas-width)] px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
        <EditorialFadeIn>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2.5">
                <span className="h-px w-6 bg-[var(--color-primary)]" />
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
                  The Modern Editorial CMS
                </p>
              </div>
              <h2 className="mt-3 font-display text-[34px] leading-[1.06] tracking-[-0.03em] text-[var(--color-on-surface)] sm:text-[44px]">
                A calm studio built for serious publishing.
              </h2>
              <p className="mt-3 font-body text-[15px] leading-7 text-[var(--color-on-surface-variant)]">
                Explore how Folio unifies a tactile writing desk, media contact
                sheet, and broadsheet journal into one cohesive workspace.
              </p>
            </div>

            <AnimatedPillTabs
              layoutId="home-studio-showcase"
              value={activeTab}
              onChange={setActiveTab}
              options={[
                { value: "editor", label: "Writing Desk" },
                { value: "journal", label: "Magazine View" },
                { value: "analytics", label: "Engagement" },
              ]}
            />
          </div>
        </EditorialFadeIn>

        {/* Interactive Browser Frame */}
        <EditorialFadeIn delay={0.08}>
          <div className="mt-10 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] shadow-[var(--shadow-lg)]">
            {/* Window Chrome */}
            <div className="flex items-center justify-between border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-outline-variant)]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-outline-variant)]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-outline-variant)]" />
              </div>

              <div className="hidden items-center gap-2 rounded-full border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-3.5 py-1 font-mono text-[10px] text-[var(--color-on-surface-variant)] sm:flex">
                <Icon name="lock" size={11} className="text-[var(--color-primary)]" />
                <span>
                  {activeTab === "editor"
                    ? "folio.studio/posts/new"
                    : activeTab === "journal"
                      ? "folio.studio/blog"
                      : "folio.studio/dashboard"}
                </span>
              </div>

              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--color-primary)]">
                Live Preview
              </span>
            </div>

            <div className="min-h-[360px] p-5 sm:p-8 lg:p-10">
              <AnimatePresence mode="wait">
                {activeTab === "editor" && (
                  <motion.div
                    key="editor"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_280px]"
                  >
                    <div className="rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-background)] p-6">
                      <div className="flex items-center gap-2 border-b border-[var(--color-outline-variant)] pb-3 font-mono text-[10px] text-[var(--color-on-surface-variant)]">
                        <span className="rounded bg-[var(--color-surface)] px-2 py-0.5 font-semibold text-[var(--color-on-surface)]">
                          Paragraph
                        </span>
                        <span className="px-1.5 font-display font-bold">B</span>
                        <span className="px-1.5 font-display italic">I</span>
                        <Icon name="link" size={13} className="mx-1" />
                        <Icon name="image" size={13} className="mx-1" />
                        <span className="ml-auto">1,240 words · 6 min</span>
                      </div>

                      <h3 className="mt-6 font-display text-[30px] leading-[1.08] tracking-[-0.03em] text-[var(--color-on-surface)] sm:text-[36px]">
                        On Slow Architecture &amp; Digital Permanence
                      </h3>
                      <p className="mt-3 font-display text-[16px] italic text-[var(--color-on-surface-variant)]">
                        Why thoughtful publishing thrives when software gets out
                        of the way.
                      </p>
                      <div className="mt-5 border-l-2 border-[var(--color-primary)] pl-4 font-display text-[15px] italic text-[var(--color-on-surface-variant)]">
                        &ldquo;Typography is the quiet architecture of a story
                        worth keeping.&rdquo;
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-background)] p-4">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--color-on-surface-variant)]">
                          Workflow State
                        </p>
                        <div className="mt-3 flex items-center justify-between">
                          <span className="rounded-full bg-[color-mix(in_srgb,var(--color-success)_12%,transparent)] px-2.5 py-0.5 font-body text-[11px] font-semibold text-[var(--color-success)]">
                            Ready to Publish
                          </span>
                          <span className="font-mono text-[10px] text-[var(--color-on-surface-variant)]">
                            4 / 4 checks
                          </span>
                        </div>
                        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--color-surface-container)]">
                          <div className="h-full w-full rounded-full bg-[var(--color-primary)]" />
                        </div>
                      </div>

                      <div className="rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-background)] p-4">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--color-on-surface-variant)]">
                          Tags &amp; Taxonomy
                        </p>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {["architecture", "essays", "craft"].map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-2.5 py-0.5 font-body text-[10px] font-medium text-[var(--color-on-surface)]"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === "journal" && (
                  <motion.div
                    key="journal"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="grid gap-6 md:grid-cols-3"
                  >
                    {[
                      {
                        issue: "NO. 01 · FEATURED",
                        title: "Notes on Warm Paper & Low-Glare Screens",
                        excerpt:
                          "Designing digital reading rooms that feel as restful as print broadsheets.",
                        meta: "Clara Whitmore · 6 min read",
                      },
                      {
                        issue: "NO. 02 · DESIGN",
                        title: "The Return of Optical Serifs on the Web",
                        excerpt:
                          "How variable optical sizing transformed long-form editorial legibility.",
                        meta: "Marcus Ellison · 4 min read",
                      },
                      {
                        issue: "NO. 03 · CULTURE",
                        title: "Building an Independent Archive That Lasts",
                        excerpt:
                          "Structured assets, clean slugs, and durable writing workflows.",
                        meta: "Elena Vance · 8 min read",
                      },
                    ].map((card) => (
                      <div
                        key={card.issue}
                        className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-background)] p-5"
                      >
                        <div>
                          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--color-primary)]">
                            {card.issue}
                          </p>
                          <h4 className="mt-3 font-display text-[22px] leading-[1.15] text-[var(--color-on-surface)]">
                            {card.title}
                          </h4>
                          <p className="mt-2.5 font-body text-[12px] leading-5 text-[var(--color-on-surface-variant)]">
                            {card.excerpt}
                          </p>
                        </div>
                        <p className="mt-5 border-t border-[var(--color-outline-variant)] pt-3 font-mono text-[10px] text-[var(--color-on-surface-variant)]">
                          {card.meta}
                        </p>
                      </div>
                    ))}
                  </motion.div>
                )}

                {activeTab === "analytics" && (
                  <motion.div
                    key="analytics"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-6"
                  >
                    <div className="grid gap-4 sm:grid-cols-3">
                      {[
                        { label: "30D Reads", val: "48.6K", delta: "+12.7%" },
                        { label: "Avg. Completion", val: "78%", delta: "+5.2%" },
                        { label: "Published Issues", val: "24", delta: "Active" },
                      ].map((stat) => (
                        <div
                          key={stat.label}
                          className="rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-background)] p-4"
                        >
                          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--color-on-surface-variant)]">
                            {stat.label}
                          </p>
                          <div className="mt-2 flex items-baseline gap-2">
                            <span className="font-display text-[30px] leading-none text-[var(--color-on-surface)]">
                              {stat.val}
                            </span>
                            <span className="font-mono text-[11px] font-semibold text-[var(--color-success)]">
                              {stat.delta}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-background)] p-5">
                      <svg
                        viewBox="0 0 600 120"
                        className="h-28 w-full"
                        aria-hidden="true"
                      >
                        <defs>
                          <linearGradient
                            id="showcase-area"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="var(--color-primary)"
                              stopOpacity="0.22"
                            />
                            <stop
                              offset="100%"
                              stopColor="var(--color-primary)"
                              stopOpacity="0"
                            />
                          </linearGradient>
                        </defs>
                        <path
                          d="M 10 95 C 90 85, 130 55, 200 65 C 270 75, 330 30, 410 38 C 480 45, 530 18, 590 14 L 590 115 L 10 115 Z"
                          fill="url(#showcase-area)"
                        />
                        <path
                          d="M 10 95 C 90 85, 130 55, 200 65 C 270 75, 330 30, 410 38 C 480 45, 530 18, 590 14"
                          fill="none"
                          stroke="var(--color-primary)"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </EditorialFadeIn>

        {/* Bento Capability Grid */}
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <EditorialFadeIn delay={0.05} className="lg:col-span-2">
            <div className="flex h-full flex-col justify-between rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-xs)]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">
                    01 · Type Specimen
                  </span>
                  <h3 className="mt-2 font-display text-[26px] leading-tight tracking-[-0.02em] text-[var(--color-on-surface)]">
                    Print-grade typography built for screens.
                  </h3>
                </div>
                <Icon
                  name="book-open"
                  size={20}
                  className="shrink-0 text-[var(--color-primary)]"
                />
              </div>

              <div className="mt-6 grid gap-3 border-t border-[var(--color-outline-variant)] pt-5 sm:grid-cols-3">
                <div>
                  <p className="font-display text-[22px] text-[var(--color-on-surface)]">
                    Newsreader
                  </p>
                  <p className="font-mono text-[10px] text-[var(--color-on-surface-variant)]">
                    Optical Display &amp; Prose
                  </p>
                </div>
                <div>
                  <p className="font-body text-[20px] font-semibold text-[var(--color-on-surface)]">
                    Hanken Grotesk
                  </p>
                  <p className="font-mono text-[10px] text-[var(--color-on-surface-variant)]">
                    Interface &amp; Navigation
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[18px] font-medium text-[var(--color-on-surface)]">
                    JetBrains Mono
                  </p>
                  <p className="font-mono text-[10px] text-[var(--color-on-surface-variant)]">
                    Slugs, Metrics &amp; Dates
                  </p>
                </div>
              </div>
            </div>
          </EditorialFadeIn>

          <EditorialFadeIn delay={0.1}>
            <div className="flex h-full flex-col justify-between rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-xs)]">
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">
                  02 · Dual Surface
                </span>
                <h3 className="mt-2 font-display text-[24px] leading-tight tracking-[-0.02em] text-[var(--color-on-surface)]">
                  Warm Paper &amp; Charcoal
                </h3>
                <p className="mt-2 font-body text-[13px] leading-6 text-[var(--color-on-surface-variant)]">
                  Switch effortlessly between daylight archival paper and
                  low-glare charcoal.
                </p>
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                className={cn(
                  "mt-6 flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] px-3.5 py-2.5 font-body text-[12px] font-semibold text-[var(--color-on-surface)] transition-colors hover:border-[var(--color-primary)]",
                )}
              >
                <span className="flex items-center gap-2">
                  <Icon
                    name={resolvedTheme === "dark" ? "moon" : "sun"}
                    size={15}
                    className="text-[var(--color-primary)]"
                  />
                  <span>
                    Currently:{" "}
                    {resolvedTheme === "dark" ? "Charcoal Dark" : "Warm Paper"}
                  </span>
                </span>
                <span className="font-mono text-[10px] text-[var(--color-primary)]">
                  Toggle
                </span>
              </button>
            </div>
          </EditorialFadeIn>
        </div>
      </div>
    </section>
  );
}

export default StudioShowcase;
