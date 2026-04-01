import type { SummaryStats } from "./useInsightsData";
import "./SummaryStatsCard.css";

interface SummaryStatsCardProps {
  stats: SummaryStats;
}

function fmt(score: number | null | undefined): string {
  return score != null ? `${score.toFixed(1)}%` : "—";
}

function fmtDate(date: string | undefined): string {
  if (!date) return "";
  const d = new Date(date + "T00:00:00");
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function SummaryStatsCard({ stats }: SummaryStatsCardProps) {
  return (
    <div className="card summary-card">
      <p className="card-title">Summary Statistics</p>
      <div className="summary-body">
        <div className="summary-stat">
          <span className="summary-stat-icon">📈</span>
          <div className="summary-stat-info">
            <span className="summary-stat-value">{fmt(stats.average)}</span>
            <span className="summary-stat-label">Average Score</span>
          </div>
        </div>
        <div className="summary-stat best">
          <span className="summary-stat-icon">⭐</span>
          <div className="summary-stat-info">
            <span className="summary-stat-value">{fmt(stats.best?.score)}</span>
            <span className="summary-stat-label">Best Day</span>
            {stats.best && <span className="summary-stat-date">{fmtDate(stats.best.date)}</span>}
          </div>
        </div>
        <div className="summary-stat worst">
          <span className="summary-stat-icon">📉</span>
          <div className="summary-stat-info">
            <span className="summary-stat-value">{fmt(stats.worst?.score)}</span>
            <span className="summary-stat-label">Worst Day</span>
            {stats.worst && <span className="summary-stat-date">{fmtDate(stats.worst.date)}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
