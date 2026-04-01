import { describe, it, expect } from "vitest";
import { Comparator } from "./comparator";
import type { Activity } from "../types";

function makeActivity(category: Activity["category"], durationMinutes: number): Activity {
  return {
    id: "test-id",
    name: "Test",
    category,
    durationMinutes,
    timestamp: new Date().toISOString(),
  };
}

describe("Comparator.compare", () => {
  it("returns no-data indicator when previousRecord is null", () => {
    const result = Comparator.compare(80, null);
    expect(result.indicator).toBe("no-data");
    expect(result.difference).toBe(0);
    expect(result.message).toBe("No previous day data available for comparison.");
  });

  it("returns improvement indicator when today > yesterday", () => {
    // yesterday: 60 min Study out of 120 total → score 50
    const previousRecord: Activity[] = [
      makeActivity("Study", 60),
      makeActivity("Idle", 60),
    ];
    // todayScore = 80 → difference = 80 - 50 = 30
    const result = Comparator.compare(80, previousRecord);
    expect(result.indicator).toBe("improvement");
    expect(result.difference).toBeGreaterThan(0);
    expect(result.difference).toBeCloseTo(30);
  });

  it("returns decline indicator when today < yesterday", () => {
    // yesterday: 90 min Study out of 90 total → score 100
    const previousRecord: Activity[] = [makeActivity("Study", 90)];
    // todayScore = 40 → difference = 40 - 100 = -60
    const result = Comparator.compare(40, previousRecord);
    expect(result.indicator).toBe("decline");
    expect(result.difference).toBeLessThan(0);
    expect(result.difference).toBeCloseTo(-60);
  });

  it("returns neutral indicator when today === yesterday", () => {
    // yesterday: 50 min Study out of 100 total → score 50
    const previousRecord: Activity[] = [
      makeActivity("Study", 50),
      makeActivity("Idle", 50),
    ];
    // todayScore = 50 → difference = 0
    const result = Comparator.compare(50, previousRecord);
    expect(result.indicator).toBe("neutral");
    expect(result.difference).toBe(0);
  });
});
