import { describe, expect, test } from "vitest";
import type { Activity, ComparisonResult, ProductivityResult } from "../types";
import { FeedbackEngine } from "./feedbackEngine";

// Helpers
function makeResult(
  score: number,
  status: ProductivityResult["status"]
): ProductivityResult {
  return {
    score,
    status,
    breakdown: {
      Study: 0,
      "Social Media": 0,
      Entertainment: 0,
      Idle: 0,
      total: 0,
      productiveTime: 0,
      unproductiveTime: 0,
    },
  };
}

function makeComparison(indicator: ComparisonResult["indicator"]): ComparisonResult {
  return { indicator, difference: 0, message: "" };
}

function makeActivity(
  category: Activity["category"],
  durationMinutes: number
): Activity {
  return {
    id: "test-id",
    name: "Test",
    category,
    durationMinutes,
    timestamp: new Date().toISOString(),
  };
}

// --- Motivational message tests ---

describe("motivational messages", () => {
  test("Highly Productive + improvement → 'Great job! You are improving!'", () => {
    const result = FeedbackEngine.evaluate(
      makeResult(80, "Highly Productive"),
      makeComparison("improvement"),
      []
    );
    expect(result.motivationalMessage).toBe("Great job! You are improving!");
  });

  test("Highly Productive + no-data → 'Great job! Keep it up!'", () => {
    const result = FeedbackEngine.evaluate(
      makeResult(80, "Highly Productive"),
      makeComparison("no-data"),
      []
    );
    expect(result.motivationalMessage).toBe("Great job! Keep it up!");
  });

  test("Moderately Productive → 'Consistency is key!'", () => {
    const result = FeedbackEngine.evaluate(
      makeResult(60, "Moderately Productive"),
      makeComparison("neutral"),
      []
    );
    expect(result.motivationalMessage).toBe("Consistency is key!");
  });

  test("Low Productivity → 'Try to reduce distractions tomorrow.'", () => {
    const result = FeedbackEngine.evaluate(
      makeResult(35, "Low Productivity"),
      makeComparison("neutral"),
      []
    );
    expect(result.motivationalMessage).toBe("Try to reduce distractions tomorrow.");
  });

  test("Very Unproductive → 'Try to reduce distractions tomorrow.'", () => {
    const result = FeedbackEngine.evaluate(
      makeResult(10, "Very Unproductive"),
      makeComparison("neutral"),
      []
    );
    expect(result.motivationalMessage).toBe("Try to reduce distractions tomorrow.");
  });
});

// --- Smart alert tests ---

describe("smart alerts", () => {
  test("social media > 120 min → alert present", () => {
    const activities = [makeActivity("Social Media", 121)];
    const result = FeedbackEngine.evaluate(
      makeResult(0, "Very Unproductive"),
      makeComparison("no-data"),
      activities
    );
    expect(result.alerts).toContain(
      "You are spending too much time on social media. Consider taking a break."
    );
  });

  test("social media exactly 120 min → alert absent", () => {
    const activities = [makeActivity("Social Media", 120)];
    const result = FeedbackEngine.evaluate(
      makeResult(0, "Very Unproductive"),
      makeComparison("no-data"),
      activities
    );
    expect(result.alerts).not.toContain(
      "You are spending too much time on social media. Consider taking a break."
    );
  });

  test("social media < 120 min → alert absent", () => {
    const activities = [makeActivity("Social Media", 60)];
    const result = FeedbackEngine.evaluate(
      makeResult(0, "Very Unproductive"),
      makeComparison("no-data"),
      activities
    );
    expect(result.alerts).not.toContain(
      "You are spending too much time on social media. Consider taking a break."
    );
  });

  test("score >= 75 → appreciation alert present", () => {
    const result = FeedbackEngine.evaluate(
      makeResult(75, "Highly Productive"),
      makeComparison("no-data"),
      []
    );
    expect(result.alerts).toContain(
      "Excellent work! Your productivity is outstanding today."
    );
  });

  test("score < 75 → appreciation alert absent", () => {
    const result = FeedbackEngine.evaluate(
      makeResult(74.9, "Moderately Productive"),
      makeComparison("neutral"),
      []
    );
    expect(result.alerts).not.toContain(
      "Excellent work! Your productivity is outstanding today."
    );
  });

  test("no alerts when no conditions met", () => {
    const result = FeedbackEngine.evaluate(
      makeResult(60, "Moderately Productive"),
      makeComparison("neutral"),
      [makeActivity("Study", 60)]
    );
    expect(result.alerts).toHaveLength(0);
  });

  test("both alerts present when both conditions met", () => {
    const activities = [
      makeActivity("Social Media", 130),
      makeActivity("Study", 200),
    ];
    const result = FeedbackEngine.evaluate(
      makeResult(75, "Highly Productive"),
      makeComparison("improvement"),
      activities
    );
    expect(result.alerts).toHaveLength(2);
    expect(result.alerts).toContain(
      "You are spending too much time on social media. Consider taking a break."
    );
    expect(result.alerts).toContain(
      "Excellent work! Your productivity is outstanding today."
    );
  });
});
