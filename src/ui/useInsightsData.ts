import { useState, useEffect } from "react";
import { Storage } from "../storage";
import { Analyzer } from "../subsystems/analyzer";
import { Tracker } from "../subsystems/tracker";

const PRODUCTIVE_THRESHOLD = 70;
const AVERAGE_THRESHOLD = 40;

export interface DayEntry {
  date: string;       // YYYY-MM-DD
  score: number;
  label: "productive" | "average" | "unproductive";
}

export interface StreakInfo {
  current: number;
  best: number;
}

export interface SummaryStats {
  average: number | null;
  best: DayEntry | null;
  worst: DayEntry | null;
}

export interface InsightsData {
  days: DayEntry[];
  streak: StreakInfo;
  stats: SummaryStats;
  loading: boolean;
}

function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function classifyScore(score: number): DayEntry["label"] {
  if (score >= PRODUCTIVE_THRESHOLD) return "productive";
  if (score >= AVERAGE_THRESHOLD) return "average";
  return "unproductive";
}

function computeStreaks(days: DayEntry[]): StreakInfo {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  let best = 0;
  let streak = 0;
  for (const day of sorted) {
    if (day.label === "productive") { streak++; if (streak > best) best = streak; }
    else streak = 0;
  }
  let current = 0;
  for (let i = sorted.length - 1; i >= 0; i--) {
    if (sorted[i].label === "productive") current++;
    else break;
  }
  return { current, best };
}

function computeStats(days: DayEntry[]): SummaryStats {
  if (days.length === 0) return { average: null, best: null, worst: null };
  const sum = days.reduce((acc, d) => acc + d.score, 0);
  const average = Math.round((sum / days.length) * 10) / 10;
  const best = days.reduce((a, b) => (b.score > a.score ? b : a));
  const worst = days.reduce((a, b) => (b.score < a.score ? b : a));
  return { average, best, worst };
}

export function useInsightsData(): InsightsData {
  const [data, setData] = useState<InsightsData>({
    days: [],
    streak: { current: 0, best: 0 },
    stats: { average: null, best: null, worst: null },
    loading: true,
  });

  useEffect(() => {
    async function load() {
      const today = toDateStr(new Date());

      // Load archived history
      const history = await Storage.loadAllHistoricalRecords();

      // Always include today's live score (from current daily record)
      const todayActivities = await Tracker.getActivities();
      if (todayActivities.length > 0) {
        // Persist today's live score into history so it shows in the heatmap
        // (won't overwrite if already archived via Reset Day)
        history[today] = todayActivities;
        await Storage.saveHistoricalRecord(today, todayActivities);
      }

      const days: DayEntry[] = Object.entries(history).map(([date, activities]) => {
        const score = Analyzer.analyze(activities).score;
        return { date, score, label: classifyScore(score) };
      });

      setData({
        days,
        streak: computeStreaks(days),
        stats: computeStats(days),
        loading: false,
      });
    }
    load();
  }, []);

  return data;
}
