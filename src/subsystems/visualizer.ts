import type { TimeBreakdown, VisualizerOutput } from "../types";
import { ALL_CATEGORIES } from "../types";

// A distinct color per category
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

export const Visualizer = {
  buildChartData(breakdown: TimeBreakdown): VisualizerOutput {
    // Only include categories that have time logged
    const activeCategories = ALL_CATEGORIES.filter((c) => (breakdown[c] ?? 0) > 0);

    if (activeCategories.length === 0) {
      return { pieChart: null, barChart: null, isEmpty: true };
    }

    const labels = activeCategories;
    const values = activeCategories.map((c) => breakdown[c] ?? 0);
    const colors = activeCategories.map((c) => CATEGORY_COLORS[c] ?? "#94a3b8");

    return {
      pieChart: { labels, values, colors },
      barChart: { labels, values, colors },
      isEmpty: false,
    };
  },
};
