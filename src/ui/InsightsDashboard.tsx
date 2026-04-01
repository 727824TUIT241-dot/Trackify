import { useInsightsData } from "./useInsightsData";
import StreakCard from "./StreakCard";
import YearlyGrid from "./YearlyGrid";
import SummaryStatsCard from "./SummaryStatsCard";
import "./InsightsDashboard.css";

export default function InsightsDashboard() {
  const { days, streak, stats, loading } = useInsightsData();

  if (loading) {
    return (
      <div className="insights-loading">
        <div className="spinner" />
        <p>Loading insights…</p>
      </div>
    );
  }

  const hasStats = days.length > 0;

  return (
    <div className="insights-screen">
      <h1 className="screen-title">Insights Dashboard</h1>

      {hasStats && (
        <div className="insights-top-row">
          <StreakCard streak={streak} />
          <SummaryStatsCard stats={stats} />
        </div>
      )}

      {/* Heatmap always renders — shows gray for days with no data */}
      <YearlyGrid days={days} />

      {!hasStats && (
        <p className="insights-hint">
          Log activities and use <strong>Reset Day</strong> on the Report screen to start building your history.
          Today's score will appear automatically once you log activities.
        </p>
      )}
    </div>
  );
}
