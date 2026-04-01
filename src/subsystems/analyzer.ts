import type {
  Activity,
  ProductivityResult,
  ProductivityStatus,
  TimeBreakdown,
} from "../types";
import { ALL_CATEGORIES, PRODUCTIVE_CATEGORIES, UNPRODUCTIVE_CATEGORIES } from "../types";

function getProductivityStatus(score: number): ProductivityStatus {
  if (score >= 75) return "Highly Productive";
  if (score >= 50) return "Moderately Productive";
  if (score >= 25) return "Low Productivity";
  return "Very Unproductive";
}

export const Analyzer = {
  analyze(activities: Activity[]): ProductivityResult {
    // Initialize all categories to 0
    const breakdown: TimeBreakdown = { total: 0, productiveTime: 0, unproductiveTime: 0 };
    for (const cat of ALL_CATEGORIES) breakdown[cat] = 0;

    if (activities.length === 0) {
      return { score: 0, status: "Very Unproductive", breakdown };
    }

    for (const activity of activities) {
      breakdown[activity.category] = (breakdown[activity.category] ?? 0) + activity.durationMinutes;
      breakdown.total += activity.durationMinutes;
    }

    breakdown.productiveTime = PRODUCTIVE_CATEGORIES.reduce((sum, c) => sum + (breakdown[c] ?? 0), 0);
    breakdown.unproductiveTime = UNPRODUCTIVE_CATEGORIES.reduce((sum, c) => sum + (breakdown[c] ?? 0), 0);

    const score = Math.round((breakdown.productiveTime / breakdown.total) * 1000) / 10;

    return {
      score,
      status: getProductivityStatus(score),
      breakdown,
    };
  },
};

export { getProductivityStatus };
