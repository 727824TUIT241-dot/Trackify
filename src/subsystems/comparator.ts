import type { Activity, ComparisonResult } from "../types";
import { Analyzer } from "./analyzer";

export const Comparator = {
  compare(todayScore: number, previousRecord: Activity[] | null): ComparisonResult {
    if (previousRecord === null) {
      return {
        indicator: "no-data",
        difference: 0,
        message: "No previous day data available for comparison.",
      };
    }

    const previousScore = Analyzer.analyze(previousRecord).score;
    const difference = todayScore - previousScore;

    let indicator: ComparisonResult["indicator"];
    if (difference > 0) {
      indicator = "improvement";
    } else if (difference < 0) {
      indicator = "decline";
    } else {
      indicator = "neutral";
    }

    return {
      indicator,
      difference,
      message: "",
    };
  },
};
