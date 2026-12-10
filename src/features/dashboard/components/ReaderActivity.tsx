import { useState } from "react";
import { motion } from "motion/react";
import {
  AnimatedPillTabs,
  EditorialHoverCard,
} from "../../../components/motion/EditorialMotion";
import Card, { CardHeader } from "../../../components/ui/Card";

const timeRanges = ["7D", "30D", "90D", "1Y"] as const;
type TimeRange = (typeof timeRanges)[number];

interface ChannelMetric {
  label: string;
  share: number;
}

interface TelemetryRangeData {
  views: string;
  change: string;
  readers: string;
  completion: string;
  yMaxLabel: string;
  yMidLabel: string;
  labels: string[];
  viewsSeries: number[];
  readersSeries: number[];
  unitSuffix: string;
  channels: ChannelMetric[];
}

const telemetryByRange: Record<TimeRange, TelemetryRangeData> = {
  "7D": {
    views: "12.8K",
    change: "+8.4%",
    readers: "8.2K",
    completion: "74%",
    yMaxLabel: "3K",
    yMidLabel: "1.5K",
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    viewsSeries: [1.4, 1.8, 1.6, 2.3, 2.0, 2.7, 2.5],
    readersSeries: [0.9, 1.2, 1.1, 1.5, 1.3, 1.8, 1.7],
    unitSuffix: "K",
    channels: [
      { label: "Direct & Bookmarks", share: 42 },
      { label: "Journal Feed", share: 33 },
      { label: "Search & Links", share: 17 },
      { label: "Newsletters", share: 8 },
    ],
  },
  "30D": {
    views: "48.6K",
    change: "+12.7%",
    readers: "31.4K",
    completion: "78%",
    yMaxLabel: "10K",
    yMidLabel: "5K",
    labels: ["W1", "W2", "W3", "W4", "W5", "W6", "W7"],
    viewsSeries: [4.6, 5.5, 6.4, 6.0, 7.6, 8.4, 9.2],
    readersSeries: [3.1, 3.6, 4.2, 3.9, 5.0, 5.6, 6.1],
    unitSuffix: "K",
    channels: [
      { label: "Direct & Bookmarks", share: 44 },
      { label: "Journal Feed", share: 31 },
      { label: "Search & Links", share: 16 },
      { label: "Newsletters", share: 9 },
    ],
  },
  "90D": {
    views: "124.8K",
    change: "+18.4%",
    readers: "82.6K",
    completion: "81%",
    yMaxLabel: "25K",
    yMidLabel: "12.5K",
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"],
    viewsSeries: [11.2, 14.5, 13.4, 18.2, 17.0, 21.8, 23.9],
    readersSeries: [7.4, 9.6, 8.8, 12.1, 11.4, 14.5, 16.0],
    unitSuffix: "K",
    channels: [
      { label: "Direct & Bookmarks", share: 41 },
      { label: "Journal Feed", share: 30 },
      { label: "Search & Links", share: 19 },
      { label: "Newsletters", share: 10 },
    ],
  },
  "1Y": {
    views: "482.4K",
    change: "+24.8%",
    readers: "318.2K",
    completion: "83%",
    yMaxLabel: "90K",
    yMidLabel: "45K",
    labels: ["Q1", "Q2", "Q3", "Q4", "Q1'", "Q2'", "Q3'"],
    viewsSeries: [32, 41, 50, 46, 62, 74, 86],
    readersSeries: [21, 27, 33, 30, 41, 49, 57],
    unitSuffix: "K",
    channels: [
      { label: "Direct & Bookmarks", share: 39 },
      { label: "Journal Feed", share: 29 },
      { label: "Search & Links", share: 21 },
      { label: "Newsletters", share: 11 },
    ],
  },
};

function createChartPoints(values: number[], minVal: number, maxVal: number) {
  const width = 700;
  const height = 220;
  const paddingX = 24;
  const paddingTop = 22;
  const paddingBottom = 18;
  const range = maxVal - minVal || 1;

  return values.map((value, index) => {
    const x = paddingX + (index / (values.length - 1)) * (width - paddingX * 2);
    const y =
      height -
      paddingBottom -
      ((value - minVal) / range) * (height - paddingTop - paddingBottom);

    return { x, y, value };
  });
}

function createPath(points: Array<{ x: number; y: number }>) {
  return points
    .map((point, index) => {
      if (index === 0) return `M ${point.x} ${point.y}`;
      const previous = points[index - 1];
      const controlPoint1X = previous.x + (point.x - previous.x) / 2;
      const controlPoint2X = point.x - (point.x - previous.x) / 2;
      return `C ${controlPoint1X} ${previous.y} ${controlPoint2X} ${point.y} ${point.x} ${point.y}`;
    })
    .join(" ");
}

function createAreaPath(points: Array<{ x: number; y: number }>) {
  if (points.length === 0) return "";
  const line = createPath(points);
  const last = points[points.length - 1];
  const first = points[0];
  return `${line} L ${last.x} 208 L ${first.x} 208 Z`;
}

export function ReaderActivity() {
  const [selectedRange, setSelectedRange] = useState<TimeRange>("30D");
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);
  const [pinnedPoint, setPinnedPoint] = useState<number | null>(null);
  const activePoint = hoveredPoint ?? pinnedPoint;

  const data = telemetryByRange[selectedRange];
  const allValues = [...data.viewsSeries, ...data.readersSeries];
  const minVal = Math.min(...allValues) * 0.72;
  const maxVal = Math.max(...allValues) * 1.08;

  const viewPoints = createChartPoints(data.viewsSeries, minVal, maxVal);
  const readerPoints = createChartPoints(data.readersSeries, minVal, maxVal);

  const viewsPath = createPath(viewPoints);
  const viewsAreaPath = createAreaPath(viewPoints);
  const readersPath = createPath(readerPoints);

  function handleRangeChange(nextRange: TimeRange) {
    setSelectedRange(nextRange);
    setHoveredPoint(null);
    setPinnedPoint(null);
  }

  return (
    <EditorialHoverCard className="h-full">
      <Card className="flex h-full flex-col justify-between">
      <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">
              Audience Telemetry
            </p>
            <span className="rounded-full border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] px-2 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.08em] text-[var(--color-on-surface-variant)]">
              Sample data
            </span>
          </div>
          <h2 className="mt-1 font-display text-[24px] leading-tight tracking-[-0.02em] text-[var(--color-on-surface)]">
            Reader engagement
          </h2>
        </div>

        <AnimatedPillTabs
          layoutId="reader-activity-range"
          value={selectedRange}
          onChange={handleRangeChange}
          options={timeRanges.map((range) => ({ value: range, label: range }))}
        />
      </CardHeader>

      <div className="flex flex-1 flex-col justify-between px-4 py-5 sm:px-6 sm:py-6">
        <div>
          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--color-on-surface-variant)]">
                {selectedRange} Views
              </p>
              <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
                <span className="font-display text-[28px] leading-none tracking-[-0.025em] text-[var(--color-on-surface)] sm:text-[30px]">
                  {data.views}
                </span>
                <span className="font-mono text-[11px] font-semibold text-[var(--color-success)]">
                  {data.change}
                </span>
              </div>
              <p className="mt-1 font-body text-[11px] text-[var(--color-on-surface-variant)]">
                Total story impressions
              </p>
            </div>

            <div>
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--color-on-surface-variant)]">
                Unique Readers
              </p>
              <div className="mt-1.5">
                <span className="font-display text-[28px] leading-none tracking-[-0.025em] text-[var(--color-on-surface)] sm:text-[30px]">
                  {data.readers}
                </span>
              </div>
              <p className="mt-1 font-body text-[11px] text-[var(--color-on-surface-variant)]">
                Active journal readers
              </p>
            </div>

            <div>
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--color-on-surface-variant)]">
                Read Completion
              </p>
              <div className="mt-1.5">
                <span className="font-display text-[28px] leading-none tracking-[-0.025em] text-[var(--color-primary)] sm:text-[30px]">
                  {data.completion}
                </span>
              </div>
              <p className="mt-1 font-body text-[11px] text-[var(--color-on-surface-variant)]">
                Average essay finish rate
              </p>
            </div>
          </div>

          {/* Series Legend */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-4 font-mono text-[10px] text-[var(--color-on-surface-variant)]">
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-[var(--color-primary)]"
                />
                <span>Story views</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-0.5 w-3 border-t-2 border-dashed border-[var(--color-outline)]"
                />
                <span>Unique readers</span>
              </span>
            </div>

            <div className="flex items-center gap-3 font-mono text-[9px] text-[var(--color-on-surface-variant)]">
              <span>Peak {data.yMaxLabel}</span>
              <span>·</span>
              <span>Mid {data.yMidLabel}</span>
            </div>
          </div>

          {/* Interactive Dual-Series Telemetry Chart */}
          <div className="mt-3">
            <div className="relative h-[185px] w-full sm:h-[215px]">
              <svg
                viewBox="0 0 700 220"
                preserveAspectRatio="none"
                className="h-full w-full"
                role="img"
                aria-label={`Reader engagement chart for ${selectedRange}`}
              >
                <defs>
                  <linearGradient
                    id="reader-area-gradient"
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

                {[22, 112, 202].map((yPos) => (
                  <line
                    key={yPos}
                    x1="24"
                    y1={yPos}
                    x2="676"
                    y2={yPos}
                    stroke="var(--color-outline-variant)"
                    strokeWidth="1"
                    vectorEffect="non-scaling-stroke"
                    strokeDasharray="4 6"
                  />
                ))}

                {activePoint !== null && (
                  <line
                    x1={viewPoints[activePoint].x}
                    y1="16"
                    x2={viewPoints[activePoint].x}
                    y2="208"
                    stroke="var(--color-outline)"
                    strokeWidth="1"
                    vectorEffect="non-scaling-stroke"
                    strokeDasharray="3 4"
                  />
                )}

                <path
                  key={`${selectedRange}-area`}
                  d={viewsAreaPath}
                  fill="url(#reader-area-gradient)"
                />

                <path
                  key={`${selectedRange}-readers`}
                  d={readersPath}
                  fill="none"
                  stroke="var(--color-outline)"
                  strokeWidth="1.75"
                  vectorEffect="non-scaling-stroke"
                  strokeDasharray="4 4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                <path
                  key={`${selectedRange}-line`}
                  d={viewsPath}
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeWidth="2.5"
                  vectorEffect="non-scaling-stroke"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength="1"
                  className="reader-line-draw"
                />
              </svg>

              {viewPoints.map((point, index) => {
                const isActive = activePoint === index;
                const readerPoint = readerPoints[index];
                return (
                  <div key={`${selectedRange}-${index}`}>
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--color-outline)] bg-[var(--color-surface)] transition-transform duration-150 ${
                        isActive ? "h-2.5 w-2.5 scale-110" : "h-1.5 w-1.5"
                      }`}
                      style={{
                        left: `${(readerPoint.x / 700) * 100}%`,
                        top: `${(readerPoint.y / 220) * 100}%`,
                      }}
                    />

                    <button
                      type="button"
                      aria-label={`${data.labels[index]}: ${data.viewsSeries[index]}${data.unitSuffix} views, ${data.readersSeries[index]}${data.unitSuffix} readers`}
                      aria-pressed={pinnedPoint === index}
                      onMouseEnter={() => setHoveredPoint(index)}
                      onMouseLeave={() =>
                        setHoveredPoint((current) =>
                          current === index ? null : current,
                        )
                      }
                      onFocus={() => setHoveredPoint(index)}
                      onBlur={() =>
                        setHoveredPoint((current) =>
                          current === index ? null : current,
                        )
                      }
                      onClick={() =>
                        setPinnedPoint((current) =>
                          current === index ? null : index,
                        )
                      }
                      className="group absolute flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2"
                      style={{
                        left: `${(point.x / 700) * 100}%`,
                        top: `${(point.y / 220) * 100}%`,
                      }}
                    >
                      <span
                        className={`block rounded-full border-2 border-[var(--color-primary)] bg-[var(--color-surface)] transition-transform duration-150 ${
                          isActive
                            ? "h-3 w-3 scale-110 shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-primary)_18%,transparent)]"
                            : "h-2.5 w-2.5 group-hover:scale-125"
                        }`}
                      />
                    </button>
                  </div>
                );
              })}

              {activePoint !== null && (
                <div
                  className={`pointer-events-none absolute z-10 whitespace-nowrap rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-3 py-2 shadow-[var(--shadow-md)] ${
                    activePoint <= 1
                      ? "translate-x-0"
                      : activePoint >= viewPoints.length - 2
                        ? "-translate-x-full"
                        : "-translate-x-1/2"
                  } ${
                    viewPoints[activePoint].y < 58
                      ? "translate-y-3"
                      : "-translate-y-[calc(100%+12px)]"
                  }`}
                  style={{
                    left: `${(viewPoints[activePoint].x / 700) * 100}%`,
                    top: `${(viewPoints[activePoint].y / 220) * 100}%`,
                  }}
                >
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--color-primary)]">
                    {data.labels[activePoint]}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] font-semibold text-[var(--color-on-surface)]">
                    {data.viewsSeries[activePoint]}
                    {data.unitSuffix} views ·{" "}
                    <span className="text-[var(--color-on-surface-variant)]">
                      {data.readersSeries[activePoint]}
                      {data.unitSuffix} readers
                    </span>
                  </p>
                </div>
              )}
            </div>

            <div className="relative mt-2.5 h-4">
              {data.labels.map((label, index) => (
                <span
                  key={label}
                  className={`absolute -translate-x-1/2 font-mono text-[10px] transition-colors ${
                    activePoint === index
                      ? "font-semibold text-[var(--color-primary)]"
                      : "text-[var(--color-on-surface-variant)]"
                  }`}
                  style={{
                    left: `${(viewPoints[index].x / 700) * 100}%`,
                  }}
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Audience Discovery Breakdown */}
        <div className="mt-6 border-t border-[var(--color-outline-variant)] pt-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--color-on-surface-variant)]">
              Discovery Channels
            </p>
            <span className="font-mono text-[10px] text-[var(--color-on-surface-variant)]">
              Share of reads
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {data.channels.map((channel) => (
              <motion.div
                key={channel.label}
                whileHover={{ y: -4, scale: 1.02 }}
                transition={{
                  type: "spring",
                  stiffness: 340,
                  damping: 22,
                  mass: 0.5,
                }}
                className="rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)]/60 px-3 py-2.5 transition-shadow duration-200 hover:shadow-[var(--shadow-md)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-body text-[11px] font-medium text-[var(--color-on-surface)]">
                    {channel.label}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] font-semibold text-[var(--color-primary)]">
                    {channel.share}%
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-outline-variant)]/60">
                  <div
                    className="h-full rounded-full bg-[var(--color-primary)] transition-[width] duration-500 ease-[var(--ease-standard)]"
                    style={{ width: `${channel.share}%` }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
      </Card>
    </EditorialHoverCard>
  );
}

export default ReaderActivity;
