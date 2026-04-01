import type { Activity } from "../types";
import "./ActivityList.css";

const CATEGORY_COLORS: Record<string, string> = {
  Study:                  "#6c63ff",
  Work:                   "#3b82f6",
  Exercise:               "#22c55e",
  Reading:                "#a78bfa",
  "Personal Development": "#06b6d4",
  Meetings:               "#f97316",
  Learning:               "#84cc16",
  "Social Media":         "#f59e0b",
  Entertainment:          "#ef4444",
  Break:                  "#64748b",
  Sleep:                  "#1e40af",
  Idle:                   "#94a3b8",
  Other:                  "#d1d5db",
};

interface ActivityListProps {
  activities: Activity[];
}

export default function ActivityList({ activities }: ActivityListProps) {
  if (activities.length === 0) {
    return (
      <div className="activity-empty">
        <span className="activity-empty-icon">📋</span>
        <p>No activities logged yet.</p>
        <p className="activity-empty-sub">Use the form to add your first entry.</p>
      </div>
    );
  }

  return (
    <ul className="activity-list">
      {[...activities].reverse().map((a) => (
        <li key={a.id} className="activity-item">
          <span
            className="activity-dot"
            style={{ background: CATEGORY_COLORS[a.category] ?? "#94a3b8" }}
          />
          <div className="activity-info">
            <span className="activity-name">{a.name}</span>
            <span className="activity-meta">{a.category}</span>
          </div>
          <span className="activity-duration">{a.durationMinutes} min</span>
        </li>
      ))}
    </ul>
  );
}
