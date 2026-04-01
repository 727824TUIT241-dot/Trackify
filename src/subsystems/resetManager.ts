import { Storage } from "../storage";
import type { Activity, ResetResult } from "../types";

export const ResetManager = {
  async reset(currentActivities: Activity[]): Promise<ResetResult> {
    try {
      await Storage.savePreviousDayRecord(currentActivities);
    } catch {
      return {
        success: false,
        message: "Reset failed. Your data has not been cleared.",
      };
    }

    // Archive to historical record (best-effort — does not fail the reset)
    try {
      const today = new Date().toISOString().slice(0, 10);
      await Storage.saveHistoricalRecord(today, currentActivities);
    } catch {
      console.error("Trackify: failed to archive historical record");
    }

    await Storage.saveDailyRecord([]);

    return {
      success: true,
      message: "Daily data has been reset. Yesterday's data has been saved.",
    };
  },
};
