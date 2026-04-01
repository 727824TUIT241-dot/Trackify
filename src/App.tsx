import { useState, useEffect, useCallback } from "react";
import { Tracker } from "./subsystems/tracker";
import { Analyzer } from "./subsystems/analyzer";
import { Comparator } from "./subsystems/comparator";
import { FeedbackEngine } from "./subsystems/feedbackEngine";
import { Visualizer } from "./subsystems/visualizer";
import { ResetManager } from "./subsystems/resetManager";
import { ReminderService } from "./subsystems/reminderService";
import { Storage } from "./storage";
import type {
  Activity,
  ProductivityResult,
  ComparisonResult,
  FeedbackResult,
  VisualizerOutput,
} from "./types";
import Nav from "./ui/Nav";
import LogScreen from "./ui/LogScreen";
import ReportScreen from "./ui/ReportScreen";
import SettingsScreen from "./ui/SettingsScreen";
import InsightsDashboard from "./ui/InsightsDashboard";
import ReminderToast from "./ui/ReminderToast";
import "./App.css";

export type Screen = "log" | "report" | "settings" | "insights";

export interface AppState {
  activities: Activity[];
  analysisResult: ProductivityResult;
  comparison: ComparisonResult;
  feedback: FeedbackResult;
  chartData: VisualizerOutput;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("log");
  const [state, setState] = useState<AppState | null>(null);
  const [showReminder, setShowReminder] = useState(false);
  const [reminderInterval, setReminderInterval] = useState(30);

  const refresh = useCallback(async () => {
    const activities = await Tracker.getActivities();
    const previousRecord = await Storage.loadPreviousDayRecord();
    const analysisResult = Analyzer.analyze(activities);
    const comparison = Comparator.compare(analysisResult.score, previousRecord);
    const feedback = FeedbackEngine.evaluate(analysisResult, comparison, activities);
    const chartData = Visualizer.buildChartData(analysisResult.breakdown);
    setState({ activities, analysisResult, comparison, feedback, chartData });

    // Auto-persist today's score to history so the heatmap stays current
    if (activities.length > 0) {
      const today = new Date().toISOString().slice(0, 10);
      Storage.saveHistoricalRecord(today, activities).catch(() => {});
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    ReminderService.start({ intervalMinutes: reminderInterval }, () => {
      setShowReminder(true);
    });
    return () => ReminderService.stop();
  }, [reminderInterval]);

  const handleReset = async () => {
    if (!state) return;
    const result = await ResetManager.reset(state.activities);
    if (result.success) await refresh();
    return result;
  };

  if (!state) {
    return (
      <div className="loading">
        <div className="spinner" />
        <p>Loading Trackify…</p>
      </div>
    );
  }

  return (
    <div className="app">
      <Nav screen={screen} onNavigate={setScreen} />
      <main className="main-content">
        {screen === "log" && (
          <LogScreen activities={state.activities} onActivityAdded={refresh} />
        )}
        {screen === "report" && (
          <ReportScreen
            analysisResult={state.analysisResult}
            comparison={state.comparison}
            feedback={state.feedback}
            chartData={state.chartData}
            onReset={handleReset}
          />
        )}
        {screen === "settings" && (
          <SettingsScreen
            reminderInterval={reminderInterval}
            onIntervalChange={setReminderInterval}
          />
        )}
        {screen === "insights" && <InsightsDashboard />}
      </main>
      {showReminder && (
        <ReminderToast onDismiss={() => setShowReminder(false)} />
      )}
    </div>
  );
}
