import type { StreakInfo } from "./useInsightsData";
import "./StreakCard.css";

interface StreakCardProps {
  streak: StreakInfo;
}

export default function StreakCard({ streak }: StreakCardProps) {
  return (
    <div className="card streak-card">
      <p className="card-title">Streak Tracking</p>
      <div className="streak-body">
        <div className="streak-item">
          <span className="streak-icon">🔥</span>
          <div className="streak-info">
            <span className="streak-value">{streak.current}</span>
            <span className="streak-label">Current Streak</span>
          </div>
        </div>
        <div className="streak-divider" />
        <div className="streak-item">
          <span className="streak-icon">🏆</span>
          <div className="streak-info">
            <span className="streak-value">{streak.best}</span>
            <span className="streak-label">Best Streak</span>
          </div>
        </div>
      </div>
      <p className="streak-note">A day is productive when score &gt; 70</p>
    </div>
  );
}
