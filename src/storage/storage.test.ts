import { describe, it, expect, beforeEach } from "vitest";
import fc from "fast-check";
import { Storage } from "./index";
import type { Activity, Category } from "../types";

// Helper to build a valid Activity
function makeActivity(overrides: Partial<Activity> = {}): Activity {
  return {
    id: crypto.randomUUID(),
    name: "Test Activity",
    category: "Study",
    durationMinutes: 30,
    timestamp: new Date().toISOString(),
    ...overrides,
  };
}

const CATEGORIES: Category[] = ["Study", "Social Media", "Entertainment", "Idle"];

// Arbitrary for Activity
const activityArb = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 50 }),
  category: fc.constantFrom(...CATEGORIES),
  durationMinutes: fc.integer({ min: 1, max: 480 }),
  timestamp: fc.date().map((d) => d.toISOString()),
});

describe("Storage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe("loadDailyRecord", () => {
    it("returns empty array when nothing is stored", async () => {
      const result = await Storage.loadDailyRecord();
      expect(result).toEqual([]);
    });

    it("returns empty array when stored value is invalid JSON", async () => {
      localStorage.setItem("trackify_daily_record", "not-json");
      const result = await Storage.loadDailyRecord();
      expect(result).toEqual([]);
    });
  });

  describe("saveDailyRecord / loadDailyRecord round-trip", () => {
    it("persists and retrieves a list of activities", async () => {
      const activities = [makeActivity(), makeActivity({ name: "Reading" })];
      await Storage.saveDailyRecord(activities);
      const loaded = await Storage.loadDailyRecord();
      expect(loaded).toEqual(activities);
    });

    it("overwrites previous daily record on save", async () => {
      await Storage.saveDailyRecord([makeActivity({ name: "First" })]);
      const second = [makeActivity({ name: "Second" })];
      await Storage.saveDailyRecord(second);
      const loaded = await Storage.loadDailyRecord();
      expect(loaded).toEqual(second);
    });
  });

  describe("loadPreviousDayRecord", () => {
    it("returns null when nothing is stored", async () => {
      const result = await Storage.loadPreviousDayRecord();
      expect(result).toBeNull();
    });

    it("returns null when stored value is invalid JSON", async () => {
      localStorage.setItem("trackify_previous_day_record", "bad-json");
      const result = await Storage.loadPreviousDayRecord();
      expect(result).toBeNull();
    });
  });

  describe("savePreviousDayRecord / loadPreviousDayRecord round-trip", () => {
    it("persists and retrieves previous day activities", async () => {
      const activities = [makeActivity({ name: "Yesterday Study" })];
      await Storage.savePreviousDayRecord(activities);
      const loaded = await Storage.loadPreviousDayRecord();
      expect(loaded).toEqual(activities);
    });
  });

  // Feature: trackify-smart-productivity-analyzer, Property: Storage round-trip preserves activity data
  describe("property: save/load round-trip", () => {
    it("daily record round-trip preserves all activity data", async () => {
      await fc.assert(
        fc.asyncProperty(fc.array(activityArb, { maxLength: 20 }), async (activities) => {
          localStorage.clear();
          await Storage.saveDailyRecord(activities);
          const loaded = await Storage.loadDailyRecord();
          expect(loaded).toEqual(activities);
        }),
        { numRuns: 100 }
      );
    });

    it("previous day record round-trip preserves all activity data", async () => {
      await fc.assert(
        fc.asyncProperty(fc.array(activityArb, { maxLength: 20 }), async (activities) => {
          localStorage.clear();
          await Storage.savePreviousDayRecord(activities);
          const loaded = await Storage.loadPreviousDayRecord();
          expect(loaded).toEqual(activities);
        }),
        { numRuns: 100 }
      );
    });
  });
});
