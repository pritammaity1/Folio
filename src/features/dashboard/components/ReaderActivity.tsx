import { useState } from "react";
import { AnimatedPillTabs } from "../../../components/motion/EditorialMotion";
import Card, { CardHeader } from "../../../components/ui/Card";

const timeRanges = ["7D", "30D", "90D", "1Y"] as const;
type TimeRange = (typeof timeRanges)[number];

const chartData: Record<TimeRange, number[]> = {
  "7D": [42, 48, 44, 58, 52, 67, 62],
  "30D": [38, 45, 51, 48, 58, 63, 67],
  "90D": [32, 41, 38, 52, 48, 61, 67],
  "1Y": [24, 31, 38, 34, 46, 55, 67],
};

const chartLabels: Record<TimeRange, string[]> = {
  "7D": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  "30D": ["W1", "W2", "W3", "W4", "W5", "W6", "W7"],
  "90D": ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"],
  "1Y": ["Q1", "Q2", "Q3", "Q4", "Q1", "Q2", "Q3"],
};

const rangeStats: Record<
  TimeRange,
  { views: string; change: string; readers: string; completion: string }
> = {
  "7D": { views: "12.8K", change: "+8.4%", readers: "8.2K", completion: "74%" },
  "30D": {
    views: "48.6K",
    change: "+12.7%",
    readers: "31.4K",
    completion: "78%",
  },
  "90D": {
    views: "124.8K",
    change: "+18.4%",
    readers: "82.6K",
    completion: "81%",
  },
  "1Y": {
    views: "482.4K",
    change: "+24.8%",
    readers: "318.2K",
    completion: "83%",
  },
};

function createChartPoints(values: number[]) {
  const width = 700;
  const height = 220;
  const paddingX = 16;
  const paddingY = 20;

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  return values.map((value, index) => {
    const x = paddingX + (index / (values.length - 1)) * (width - paddingX * 2);
    const y =
      height - paddingY - ((value - min) / range) * (height - paddingY * 2);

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
  return `${line} L ${last.x} 215 L ${first.x} 215 Z`;
}

export function ReaderActivity() {
  const [selectedRange, setSelectedRange] = useState<TimeRange>("30D");
  const [activePoint, setActivePoint] = useState<number | null>(null);

  const values = chartData[selectedRange];
  const labels = chartLabels[selectedRange];
  const stats = rangeStats[selectedRange];

  const points = createChartPoints(values);
  const path = createPath(points);
  const areaPath = createAreaPath(points);

  function handleRangeChange(nextRange: TimeRange) {
    setSelectedRange(nextRange);
    setActivePoint(null);
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">
            Audience Telemetry
          </p>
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

      <div className="px-4 py-5 sm:px-6 sm:py-6">
        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--color-on-surface-variant)]">
              {selectedRange} Views
            </p>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
              <span className="font-display text-[28px] leading-none tracking-[-0.025em] text-[var(--color-on-surface)] sm:text-[30px]">
                {stats.views}
              </span>
              <span className="font-mono text-[11px] font-semibold text-[var(--color-success)]">
                {stats.change}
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
                {stats.readers}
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
                {stats.completion}
              </span>
            </div>
            <p className="mt-1 font-body text-[11px] text-[var(--color-on-surface-variant)]">
              Average essay finish rate
            </p>
          </div>
        </div>

        <div className="mt-7">
          <div className="relative h-[180px] w-full sm:h-[215px]">
            <svg
              viewBox="0 0 700 220"
              preserveAspectRatio="none"
              className="h-full w-full"
              role="img"
              aria-label={`Reader activity chart for ${selectedRange}`}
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
                    stopOpacity="0.20"
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--color-primary)"
                    stopOpacity="0"
                  />
                </linearGradient>
              </defs>

              {[20, 110, 200].map((yPos) => (
                <line
                  key={yPos}
                  x1="16"
                  y1={yPos}
                  x2="684"
                  y2={yPos}
                  stroke="var(--color-outline-variant)"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                  strokeDasharray="4 6"
                />
              ))}

              <path
                key={`${selectedRange}-area`}
                d={areaPath}
                fill="url(#reader-area-gradient)"
              />

              <path
                key={`${selectedRange}-line`}
                d={path}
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

            {points.map((point, index) => {
              const isActive = activePoint === index;
              return (
                <button
                  key={`${selectedRange}-${index}`}
                  type="button"
                  aria-label={`${labels[index]}: ${values[index]}K views`}
                  onMouseEnter={() => setActivePoint(index)}
                  onMouseLeave={() => setActivePoint(null)}
                  onFocus={() => setActivePoint(index)}
                  onBlur={() => setActivePoint(null)}
                  onClick={() => setActivePoint(isActive ? null : index)}
                  className="group absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus:outline-none"
                  style={{
                    left: `${(point.x / 700) * 100}%`,
                    top: `${(point.y / 220) * 100}%`,
                  }}
                >
                  <span
                    className={`block rounded-full border-2 border-[var(--color-primary)] bg-[var(--color-surface)] transition-transform duration-150 ${
                      isActive
                        ? "h-3 w-3 scale-110"
                        : "h-2 w-2 group-hover:scale-125"
                    }`}
                  />
                </button>
              );
            })}

            {activePoint !== null && (
              <div
                className={`pointer-events-none absolute z-10 whitespace-nowrap rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-2.5 py-1.5 shadow-[var(--shadow-md)] ${
                  activePoint === 0
                    ? "translate-x-0"
                    : activePoint === points.length - 1
                      ? "-translate-x-full"
                      : "-translate-x-1/2"
                } ${
                  points[activePoint].y < 52
                    ? "translate-y-3"
                    : "-translate-y-[calc(100%+10px)]"
                }`}
                style={{
                  left: `${(points[activePoint].x / 700) * 100}%`,
                  top: `${(points[activePoint].y / 220) * 100}%`,
                }}
              >
                <p className="font-mono text-[10px] font-semibold text-[var(--color-on-surface)]">
                  {labels[activePoint]} · {values[activePoint]}K views
                </p>
              </div>
            )}
          </div>

          <div className="mt-3 flex justify-between px-1">
            {labels.map((label) => (
              <span
                key={label}
                className="font-mono text-[10px] text-[var(--color-on-surface-variant)]"
              >
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}

export default ReaderActivity;
