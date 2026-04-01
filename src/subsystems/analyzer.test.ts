import { describe, expect, test } from "vitest";
import type { Activity } from "../types";
import { Analyzer } from "./analyzer";

function makeActivity(
  category: Activity["category"],
  durationMinutes: number
): Activity {
  return {
    id: crypto.randomUUID(),
    name: "test",
    category,
    durationMinutes,
    timestamp: new Date().toISOString(),
  };
}

describe("Analyzer.analyze", () => {
  test("empty list returns score=0, all totals=0, status='Very Unproductive'", () => {
    const result = Analyzer.analyze([]);
    expect(result.score).toBe(0);
    expect(result.status).toBe("Very Unproductive");
    expect(result.breakdown.Study).toBe(0);
    expect(result.breakdown["Social Media"]).toBe(0);
    expect(result.breakdown.Entertainment).toBe(0);
    expect(result.breakdown.Idle).toBe(0);
    expect(result.breakdown.total).toBe(0);
    expect(result.breakdown.productiveTime).toBe(0);
    expect(result.breakdown.unproductiveTime).toBe(0);
  });

  test("productiveTime equals Study total", () => {
    const activities = [
      makeActivity("Study", 60),
      makeActivity("Social Media", 30),
      makeActivity("Idle", 10),
    ];
    const result = Analyzer.analyze(activities);
    expect(result.breakdown.productiveTime).toBe(60);
    expect(result.breakdown.Study).toBe(60);
  });

  test("unproductiveTime equals Social Media + Entertainment total", () => {
    const activities = [
      makeActivity("Social Media", 40),
      makeActivity("Entertainment", 20),
      makeActivity("Study", 10),
    ];
    const result = Analyzer.analyze(activities);
    expect(result.breakdown.unproductiveTime).toBe(60);
    expect(result.breakdown["Social Media"]).toBe(40);
    expect(result.breakdown.Entertainment).toBe(20);
  });

  test("per-category totals are correct", () => {
    const activities = [
      makeActivity("Study", 30),
      makeActivity("Study", 20),
      makeActivity("Social Media", 15),
      makeActivity("Entertainment", 10),
      makeActivity("Idle", 5),
    ];
    const result = Analyzer.analyze(activities);
    expect(result.breakdown.Study).toBe(50);
    expect(result.breakdown["Social Media"]).toBe(15);
    expect(result.breakdown.Entertainment).toBe(10);
    expect(result.breakdown.Idle).toBe(5);
    expect(result.breakdown.total).toBe(80);
  });

  test("score formula: (studyTotal / totalTime) * 100 rounded to 1 decimal", () => {
    // 30 study out of 90 total = 33.3...%
    const activities = [
      makeActivity("Study", 30),
      makeActivity("Social Media", 60),
    ];
    const result = Analyzer.analyze(activities);
    expect(result.score).toBe(33.3);
  });

  test("score rounds to 1 decimal place", () => {
    // 1 study out of 3 total = 33.333...% → 33.3
    const activities = [
      makeActivity("Study", 1),
      makeActivity("Idle", 2),
    ];
    const result = Analyzer.analyze(activities);
    expect(result.score).toBe(33.3);
  });

  // Boundary tests
  test("score exactly 75 → 'Highly Productive'", () => {
    // 75 study out of 100 total
    const activities = [
      makeActivity("Study", 75),
      makeActivity("Idle", 25),
    ];
    const result = Analyzer.analyze(activities);
    expect(result.score).toBe(75);
    expect(result.status).toBe("Highly Productive");
  });

  test("score exactly 50 → 'Moderately Productive'", () => {
    const activities = [
      makeActivity("Study", 50),
      makeActivity("Idle", 50),
    ];
    const result = Analyzer.analyze(activities);
    expect(result.score).toBe(50);
    expect(result.status).toBe("Moderately Productive");
  });

  test("score exactly 25 → 'Low Productivity'", () => {
    const activities = [
      makeActivity("Study", 25),
      makeActivity("Idle", 75),
    ];
    const result = Analyzer.analyze(activities);
    expect(result.score).toBe(25);
    expect(result.status).toBe("Low Productivity");
  });

  test("score just below 75 → 'Moderately Productive'", () => {
    // 74 study out of 100 total
    const activities = [
      makeActivity("Study", 74),
      makeActivity("Idle", 26),
    ];
    const result = Analyzer.analyze(activities);
    expect(result.score).toBe(74);
    expect(result.status).toBe("Moderately Productive");
  });

  test("score just below 25 → 'Very Unproductive'", () => {
    // 24 study out of 100 total
    const activities = [
      makeActivity("Study", 24),
      makeActivity("Idle", 76),
    ];
    const result = Analyzer.analyze(activities);
    expect(result.score).toBe(24);
    expect(result.status).toBe("Very Unproductive");
  });

  test("all study activities → score 100, 'Highly Productive'", () => {
    const activities = [
      makeActivity("Study", 60),
      makeActivity("Study", 30),
    ];
    const result = Analyzer.analyze(activities);
    expect(result.score).toBe(100);
    expect(result.status).toBe("Highly Productive");
  });

  test("no study activities → score 0, 'Very Unproductive'", () => {
    const activities = [
      makeActivity("Social Media", 30),
      makeActivity("Entertainment", 30),
    ];
    const result = Analyzer.analyze(activities);
    expect(result.score).toBe(0);
    expect(result.status).toBe("Very Unproductive");
  });
});
