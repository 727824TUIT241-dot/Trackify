import { describe, expect, test } from "vitest";
import type { TimeBreakdown } from "../types";
import { Visualizer } from "./visualizer";

function makeBreakdown(
  study: number,
  socialMedia: number,
  entertainment: number,
  idle: number
): TimeBreakdown {
  return {
    Study: study,
    "Social Media": socialMedia,
    Entertainment: entertainment,
    Idle: idle,
    total: study + socialMedia + entertainment + idle,
    productiveTime: study,
    unproductiveTime: socialMedia + entertainment,
  };
}

describe("Visualizer.buildChartData", () => {
  test("non-empty breakdown returns pieChart and barChart with 4 labels", () => {
    const breakdown = makeBreakdown(60, 30, 20, 10);
    const result = Visualizer.buildChartData(breakdown);

    expect(result.isEmpty).toBe(false);
    expect(result.pieChart).not.toBeNull();
    expect(result.barChart).not.toBeNull();
    expect(result.pieChart!.labels).toHaveLength(4);
    expect(result.barChart!.labels).toHaveLength(4);
  });

  test("labels are Study, Social Media, Entertainment, Idle in order", () => {
    const breakdown = makeBreakdown(60, 30, 20, 10);
    const result = Visualizer.buildChartData(breakdown);

    expect(result.pieChart!.labels).toEqual(["Study", "Social Media", "Entertainment", "Idle"]);
    expect(result.barChart!.labels).toEqual(["Study", "Social Media", "Entertainment", "Idle"]);
  });

  test("values match the corresponding breakdown totals", () => {
    const breakdown = makeBreakdown(60, 30, 20, 10);
    const result = Visualizer.buildChartData(breakdown);

    expect(result.pieChart!.values).toEqual([60, 30, 20, 10]);
    expect(result.barChart!.values).toEqual([60, 30, 20, 10]);
  });

  test("all-zero breakdown returns isEmpty: true and null charts", () => {
    const breakdown = makeBreakdown(0, 0, 0, 0);
    const result = Visualizer.buildChartData(breakdown);

    expect(result.isEmpty).toBe(true);
    expect(result.pieChart).toBeNull();
    expect(result.barChart).toBeNull();
  });

  test("partial zeros still returns charts when at least one category is non-zero", () => {
    const breakdown = makeBreakdown(90, 0, 0, 0);
    const result = Visualizer.buildChartData(breakdown);

    expect(result.isEmpty).toBe(false);
    expect(result.pieChart).not.toBeNull();
    // Only active categories (non-zero) are included in the chart
    expect(result.pieChart!.values).toEqual([90]);
    expect(result.pieChart!.labels).toEqual(["Study"]);
  });
});
