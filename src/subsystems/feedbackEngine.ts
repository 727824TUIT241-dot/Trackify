import type { Activity, ComparisonResult, FeedbackResult, ProductivityResult } from "../types";

export const FeedbackEngine = {
  evaluate(
    result: ProductivityResult,
    comparison: ComparisonResult,
    activities: Activity[]
  ): FeedbackResult {
    // Motivational message
    let motivationalMessage: string | null = null;

    if (result.status === "Highly Productive") {
      if (comparison.indicator === "improvement") {
        motivationalMessage = "Great job! You are improving!";
      } else if (comparison.indicator === "no-data") {
        motivationalMessage = "Great job! Keep it up!";
      }
    } else if (result.status === "Moderately Productive") {
      motivationalMessage = "Consistency is key!";
    } else {
      // Low Productivity or Very Unproductive
      motivationalMessage = "Try to reduce distractions tomorrow.";
    }

    // Smart alerts
    const alerts: string[] = [];

    const socialMediaTotal = activities
      .filter((a) => a.category === "Social Media")
      .reduce((sum, a) => sum + a.durationMinutes, 0);

    if (socialMediaTotal > 120) {
      alerts.push(
        "You are spending too much time on social media. Consider taking a break."
      );
    }

    if (result.score >= 75) {
      alerts.push("Excellent work! Your productivity is outstanding today.");
    }

    return { motivationalMessage, alerts };
  },
};
