import type { ComparisonResult } from "../types";
import "./ComparisonPanel.css";

interface ComparisonPanelProps {
  comparison: ComparisonResult;
}

const INDICATOR_CONFIG = {
  improvement: { icon: "📈", label: "Improvement",  color: "#22c55e" },
  decline:     { icon: "📉", label: "Decline",       color: "#ef4444" },
  neutral:     { icon: "➡️", label: "No Change",     color: "#94a3b8" },
  "no-data":   { icon: "📅", label: "No Prior Data", color: "#6c63ff" },
};

export default function ComparisonPanel({ comparison }: ComparisonPanelProps) {
  const cfg = INDICATOR_CONFIG[comparison.indicator];

  return (
    <div className="card comparison-panel">
      <p className="card-title">vs. Yesterday</p>
      <div className="comparison-body">
        <span className="comparison-icon">{cfg.icon}</span>
        <div className="comparison-info">
          <span className="comparison-label" style={{ color: cfg.color }}>{cfg.label}</span>
          {comparison.indicator === "no-data" ? (
            <span className="comparison-msg">{comparison.message}</span>
          ) : (
            <span className="comparison-diff" style={{ color: cfg.color }}>
              {comparison.difference > 0 ? "+" : ""}
              {comparison.difference.toFixed(1)} pts
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
