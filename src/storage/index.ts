import type { Activity } from "../types";

const DAILY_RECORD_KEY = "trackify_daily_record";
const PREVIOUS_DAY_RECORD_KEY = "trackify_previous_day_record";
const HISTORICAL_RECORD_KEY = "trackify_historical_record";

export type HistoricalRecord = Record<string, Activity[]>; // key: YYYY-MM-DD

export const Storage = {
  async saveDailyRecord(activities: Activity[]): Promise<void> {
    localStorage.setItem(DAILY_RECORD_KEY, JSON.stringify(activities));
  },

  async loadDailyRecord(): Promise<Activity[]> {
    const raw = localStorage.getItem(DAILY_RECORD_KEY);
    if (!raw) return [];
    try { return JSON.parse(raw) as Activity[]; } catch { return []; }
  },

  async savePreviousDayRecord(activities: Activity[]): Promise<void> {
    localStorage.setItem(PREVIOUS_DAY_RECORD_KEY, JSON.stringify(activities));
  },

  async loadPreviousDayRecord(): Promise<Activity[] | null> {
    const raw = localStorage.getItem(PREVIOUS_DAY_RECORD_KEY);
    if (raw === null) return null;
    try { return JSON.parse(raw) as Activity[]; } catch { return null; }
  },

  // Historical record — date-indexed archive
  async saveHistoricalRecord(date: string, activities: Activity[]): Promise<void> {
    const all = await this.loadAllHistoricalRecords();
    all[date] = activities;
    localStorage.setItem(HISTORICAL_RECORD_KEY, JSON.stringify(all));
  },

  async loadAllHistoricalRecords(): Promise<HistoricalRecord> {
    const raw = localStorage.getItem(HISTORICAL_RECORD_KEY);
    if (!raw) return {};
    try { return JSON.parse(raw) as HistoricalRecord; } catch {
      console.error("Trackify: failed to parse historical record");
      return {};
    }
  },

  async loadHistoricalRecord(date: string): Promise<Activity[] | null> {
    const all = await this.loadAllHistoricalRecords();
    return all[date] ?? null;
  },
};
