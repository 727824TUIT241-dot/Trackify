import type { ProductivityResult } from "../types";
import { ALL_CATEGORIES } from "../types";
import "./ScorePanel.css";

const STATUS_COLORS: Record<string, string> = {
  "Highly Productive":    "#22c55e",
  "Moderately Productive":"#6c63ff",
  "Low Productivity":     "#f59e0b",
  "Very Unproductive":    "#ef4444",
};

interface ScorePanelProps {
  result: ProductivityResult;
}

export default function ScorePanel({ result }: ScorePanelProps) {
  const color = STATUS_COLORS[result.status] ?? "#94a3b8";
  const circumference = 2 * Math.PI * 44;
  const offset = circumference - (result.score / 100) * circumference;

  // Only show categories that have time logged
  const activeCategories = ALL_CATEGORIES.filter((c) => (result.breakdown[c] ?? 0) > 0);

  return (
    <div className="card score-panel">
      <p className="card-title">Productivity Score</p>
      <div className="score-body">
        <div className="score-ring-wrap">
          <svg className="score-ring" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="44" className="score-ring-bg" />
            <circle
              cx="50" cy="50" r="44"
              className="score-ring-fill"
              style={{
                stroke: color,
                strokeDasharray: circumference,
                strokeDashoffset: offset,
              }}
            />
          </svg>
          <div className="score-center">
            <span className="score-value">{result.score.toFixed(1)}</span>
            <span className="score-pct">%</span>
          </div>
        </div>
        <div className="score-meta">
          <span className="score-status" style={{ color }}>{result.status}</span>
          <div className="score-breakdown">
            {activeCategories.length === 0 ? (
              <p className="score-no-data">No activities logged yet.</p>
            ) : (
              activeCategories.map((c) => (
                <div key={c} className="score-row">
                  <span>{c}</span>
                  <strong>{result.breakdown[c]} min</strong>
                </div>
              ))
            )}
            {activeCategories.length > 0 && (
              <div className="score-row score-total">
                <span>Total</span>
                <strong>{result.breakdown.total} min</strong>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
