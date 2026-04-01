import { Storage } from "../storage";
import type { Activity, AddActivityResult, Category } from "../types";
import { ALL_CATEGORIES } from "../types";

function isValidCategory(value: string): value is Category {
  return (ALL_CATEGORIES as string[]).includes(value);
}

export const Tracker = {
  async addActivity(
    name: string,
    category: string,
    durationMinutes: number
  ): Promise<AddActivityResult> {
    // Validate name
    if (!name || name.trim().length === 0) {
      return { success: false, error: "Activity name cannot be empty." };
    }

    // Validate category
    if (!isValidCategory(category)) {
      return { success: false, error: "Please select a valid category." };
    }

    // Validate durationMinutes: must be a positive integer (> 0, no decimals)
    if (
      !Number.isInteger(durationMinutes) ||
      durationMinutes <= 0
    ) {
      return {
        success: false,
        error: "Duration must be a positive whole number of minutes.",
      };
    }

    const activity: Activity = {
      id: crypto.randomUUID(),
      name: name.trim(),
      category,
      durationMinutes,
      timestamp: new Date().toISOString(),
    };

    const existing = await Storage.loadDailyRecord();
    await Storage.saveDailyRecord([...existing, activity]);

    return { success: true, activity };
  },

  async getActivities(): Promise<Activity[]> {
    return Storage.loadDailyRecord();
  },
};
