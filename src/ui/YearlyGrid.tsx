import { useState, useMemo, useRef } from "react";
import type { DayEntry } from "./useInsightsData";
import "./YearlyGrid.css";

interface YearlyGridProps {
  days: DayEntry[];
}

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const DOW_LABELS = ["Mon","","Wed","","Fri","","Sun"];

// Color scale: no-data → unproductive → average → productive
const COLORS = {
  nodata:       "#1e2235",
  unproductive: "#7f1d1d",
  average:      "#92400e",
  productive:   "#166534",
  productiveHi: "#22c55e",
};

function scoreToColor(score: number | null): string {
  if (score === null) return COLORS.nodata;
  if (score >= 70) return score >= 85 ? COLORS.productiveHi : COLORS.productive;
  if (score >= 40) return COLORS.average;
  return COLORS.unproductive;
}

/** Returns YYYY-MM-DD for a local date */
function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** ISO day-of-week: Mon=0 … Sun=6 */
function isoDow(d: Date): number {
  return (d.getDay() + 6) % 7;
}

interface Cell {
  dateStr: string;
  score: number | null;
  inYear: boolean;
  isToday: boolean;
}

interface GridData {
  weeks: Cell[][];           // weeks[col][row 0..6]
  monthCols: { label: string; col: number }[];
}

function buildGrid(year: number, scoreMap: Map<string, number>): GridData {
  const today = toDateStr(new Date());

  // Start grid on the Monday on/before Jan 1
  const jan1 = new Date(year, 0, 1);
  const startOffset = isoDow(jan1);
  const gridStart = new Date(year, 0, 1 - startOffset);

  // End grid on the Sunday on/after Dec 31
  const dec31 = new Date(year, 11, 31);
  const endOffset = (6 - isoDow(dec31));
  const gridEnd = new Date(year, 11, 31 + endOffset);

  const weeks: Cell[][] = [];
  const monthCols: { label: string; col: number }[] = [];
  let seenMonths = new Set<number>();

  const cursor = new Date(gridStart);
  let col = 0;

  while (cursor <= gridEnd) {
    const week: Cell[] = [];
    for (let row = 0; row < 7; row++) {
      const dateStr = toDateStr(cursor);
      const inYear = cursor.getFullYear() === year;

      // Track month label position (first week a month appears)
      if (inYear) {
        const m = cursor.getMonth();
        if (!seenMonths.has(m)) {
          seenMonths.add(m);
          monthCols.push({ label: MONTHS[m], col });
        }
      }

      week.push({
        dateStr,
        score: inYear ? (scoreMap.get(dateStr) ?? null) : null,
        inYear,
        isToday: dateStr === today,
      });

      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(week);
    col++;
  }

  return { weeks, monthCols };
}

interface TooltipState {
  x: number;
  y: number;
  dateStr: string;
  score: number | null;
}

export default function YearlyGrid({ days }: YearlyGridProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  // Available years from data + current year always shown
  const currentYear = new Date().getFullYear();
  const years = useMemo(() => {
    const ys = new Set<number>([currentYear]);
    for (const d of days) ys.add(parseInt(d.date.slice(0, 4), 10));
    return [...ys].sort((a, b) => b - a);
  }, [days, currentYear]);

  const [selectedYear, setSelectedYear] = useState(currentYear);

  const scoreMap = useMemo(() => {
    const m = new Map<string, number>();
    for (const d of days) m.set(d.date, d.score);
    return m;
  }, [days]);

  const { weeks, monthCols } = useMemo(
    () => buildGrid(selectedYear, scoreMap),
    [selectedYear, scoreMap]
  );

  const CELL = 12;
  const GAP  = 3;
  const STEP = CELL + GAP;
  const DAY_LABEL_W = 28;
  const gridW = weeks.length * STEP - GAP;
  const gridH = 7 * STEP - GAP;

  function handleMouseEnter(e: React.MouseEvent, cell: Cell) {
    if (!cell.inYear) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setTooltip({ x: rect.left + CELL / 2, y: rect.top, dateStr: cell.dateStr, score: cell.score });
  }

  function formatTooltipDate(dateStr: string): string {
    const [y, m, d] = dateStr.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, {
      weekday: "short", month: "short", day: "numeric", year: "numeric",
    });
  }

  return (
    <div className="card yearly-grid-card" ref={containerRef}>
      {/* Header */}
      <div className="yearly-header">
        <p className="card-title" style={{ marginBottom: 0 }}>
          Yearly Productivity — {selectedYear}
        </p>
        <div className="yearly-year-tabs">
          {years.map((y) => (
            <button
              key={y}
              className={`yearly-year-btn ${y === selectedYear ? "active" : ""}`}
              onClick={() => setSelectedYear(y)}
            >
              {y}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable grid */}
      <div className="yearly-scroll">
        {/* Month labels row */}
        <div className="yearly-month-row" style={{ marginLeft: DAY_LABEL_W, width: gridW }}>
          {monthCols.map(({ label, col }) => (
            <span
              key={label}
              className="yearly-month-label"
              style={{ left: col * STEP }}
            >
              {label}
            </span>
          ))}
        </div>

        {/* Body: day-of-week labels + cells */}
        <div className="yearly-body">
          {/* Day labels */}
          <div className="yearly-dow" style={{ width: DAY_LABEL_W, height: gridH }}>
            {DOW_LABELS.map((lbl, i) => (
              <span
                key={i}
                className="yearly-dow-label"
                style={{ top: i * STEP + (CELL - 10) / 2 }}
              >
                {lbl}
              </span>
            ))}
          </div>

          {/* SVG grid — one rect per cell for performance */}
          <svg
            width={gridW}
            height={gridH}
            className="yearly-svg"
            onMouseLeave={() => setTooltip(null)}
          >
            {weeks.map((week, wi) =>
              week.map((cell, di) => {
                const x = wi * STEP;
                const y = di * STEP;
                const fill = cell.inYear ? scoreToColor(cell.score) : "transparent";
                return (
                  <rect
                    key={`${wi}-${di}`}
                    x={x} y={y}
                    width={CELL} height={CELL}
                    rx={2} ry={2}
                    fill={fill}
                    stroke={cell.isToday ? "#fff" : "none"}
                    strokeWidth={cell.isToday ? 1.5 : 0}
                    className={cell.inYear ? "yearly-rect" : ""}
                    onMouseEnter={(e) => handleMouseEnter(e, cell)}
                    onMouseLeave={() => setTooltip(null)}
                  />
                );
              })
            )}
          </svg>
        </div>

        {/* Legend */}
        <div className="yearly-legend">
          <span className="yearly-legend-text">Less</span>
          {[COLORS.nodata, COLORS.unproductive, COLORS.average, COLORS.productive, COLORS.productiveHi].map((c) => (
            <span key={c} className="yearly-legend-cell" style={{ background: c }} />
          ))}
          <span className="yearly-legend-text">More</span>
          <span className="yearly-legend-sep" />
          <span className="yearly-legend-cell" style={{ background: COLORS.nodata }} />
          <span className="yearly-legend-text">No data</span>
          <span className="yearly-legend-sep" />
          <span
            className="yearly-legend-cell"
            style={{ background: COLORS.nodata, outline: "1.5px solid #fff" }}
          />
          <span className="yearly-legend-text">Today</span>
        </div>
      </div>

      {/* Tooltip — rendered in a portal-like fixed position */}
      {tooltip && (
        <div
          className="yearly-tooltip"
          style={{ left: tooltip.x, top: tooltip.y - 52 }}
        >
          <span className="yearly-tooltip-date">{formatTooltipDate(tooltip.dateStr)}</span>
          <span className="yearly-tooltip-score">
            {tooltip.score !== null ? `${tooltip.score.toFixed(1)}% productivity` : "No data"}
          </span>
        </div>
      )}
    </div>
  );
}
