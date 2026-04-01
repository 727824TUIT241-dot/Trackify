import { describe, it, expect, beforeEach } from "vitest";
import { Tracker } from "./tracker";

describe("Tracker", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  // --- Validation failures ---

  describe("addActivity - name validation", () => {
    it("rejects empty name", async () => {
      const result = await Tracker.addActivity("", "Study", 30);
      expect(result.success).toBe(false);
      expect(result.error).toBe("Activity name cannot be empty.");
    });

    it("rejects whitespace-only name", async () => {
      const result = await Tracker.addActivity("   ", "Study", 30);
      expect(result.success).toBe(false);
      expect(result.error).toBe("Activity name cannot be empty.");
    });

    it("rejects tab-only name", async () => {
      const result = await Tracker.addActivity("\t\n", "Study", 30);
      expect(result.success).toBe(false);
      expect(result.error).toBe("Activity name cannot be empty.");
    });
  });

  describe("addActivity - category validation", () => {
    it("rejects invalid category", async () => {
      const result = await Tracker.addActivity("Reading", "InvalidCategory", 30);
      expect(result.success).toBe(false);
      expect(result.error).toBe("Please select a valid category.");
    });

    it("rejects empty category string", async () => {
      const result = await Tracker.addActivity("Reading", "", 30);
      expect(result.success).toBe(false);
      expect(result.error).toBe("Please select a valid category.");
    });

    it("rejects case-mismatched category", async () => {
      const result = await Tracker.addActivity("Reading", "study", 30);
      expect(result.success).toBe(false);
      expect(result.error).toBe("Please select a valid category.");
    });
  });

  describe("addActivity - duration validation", () => {
    it("rejects zero duration", async () => {
      const result = await Tracker.addActivity("Reading", "Study", 0);
      expect(result.success).toBe(false);
      expect(result.error).toBe(
        "Duration must be a positive whole number of minutes."
      );
    });

    it("rejects negative duration", async () => {
      const result = await Tracker.addActivity("Reading", "Study", -5);
      expect(result.success).toBe(false);
      expect(result.error).toBe(
        "Duration must be a positive whole number of minutes."
      );
    });

    it("rejects decimal duration", async () => {
      const result = await Tracker.addActivity("Reading", "Study", 1.5);
      expect(result.success).toBe(false);
      expect(result.error).toBe(
        "Duration must be a positive whole number of minutes."
      );
    });

    it("rejects 0.5 duration", async () => {
      const result = await Tracker.addActivity("Reading", "Study", 0.5);
      expect(result.success).toBe(false);
      expect(result.error).toBe(
        "Duration must be a positive whole number of minutes."
      );
    });
  });

  // --- Validation does not mutate storage ---

  describe("addActivity - failed validation does not mutate storage", () => {
    it("does not store anything on name error", async () => {
      await Tracker.addActivity("", "Study", 30);
      const activities = await Tracker.getActivities();
      expect(activities).toHaveLength(0);
    });

    it("does not store anything on category error", async () => {
      await Tracker.addActivity("Reading", "Invalid", 30);
      const activities = await Tracker.getActivities();
      expect(activities).toHaveLength(0);
    });

    it("does not store anything on duration error", async () => {
      await Tracker.addActivity("Reading", "Study", 0);
      const activities = await Tracker.getActivities();
      expect(activities).toHaveLength(0);
    });
  });

  // --- Successful addition ---

  describe("addActivity - success", () => {
    it("returns success with activity on valid input", async () => {
      const result = await Tracker.addActivity("Reading", "Study", 60);
      expect(result.success).toBe(true);
      expect(result.error).toBeUndefined();
      expect(result.activity).toBeDefined();
      expect(result.activity!.name).toBe("Reading");
      expect(result.activity!.category).toBe("Study");
      expect(result.activity!.durationMinutes).toBe(60);
    });

    it("trims name before storing", async () => {
      const result = await Tracker.addActivity("  Reading  ", "Study", 60);
      expect(result.success).toBe(true);
      expect(result.activity!.name).toBe("Reading");
    });

    it("generates a UUID id", async () => {
      const result = await Tracker.addActivity("Reading", "Study", 60);
      expect(result.activity!.id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      );
    });

    it("sets an ISO 8601 timestamp", async () => {
      const result = await Tracker.addActivity("Reading", "Study", 60);
      expect(() => new Date(result.activity!.timestamp)).not.toThrow();
      expect(new Date(result.activity!.timestamp).toISOString()).toBe(
        result.activity!.timestamp
      );
    });

    it("stores activity in daily record", async () => {
      await Tracker.addActivity("Reading", "Study", 60);
      const activities = await Tracker.getActivities();
      expect(activities).toHaveLength(1);
      expect(activities[0].name).toBe("Reading");
    });

    it("appends multiple activities", async () => {
      await Tracker.addActivity("Reading", "Study", 60);
      await Tracker.addActivity("YouTube", "Entertainment", 30);
      const activities = await Tracker.getActivities();
      expect(activities).toHaveLength(2);
    });

    it("accepts all valid categories", async () => {
      const categories = ["Study", "Social Media", "Entertainment", "Idle"] as const;
      for (const cat of categories) {
        localStorage.clear();
        const result = await Tracker.addActivity("Test", cat, 10);
        expect(result.success).toBe(true);
      }
    });
  });

  // --- getActivities ---

  describe("getActivities", () => {
    it("returns empty array when no activities logged", async () => {
      const activities = await Tracker.getActivities();
      expect(activities).toEqual([]);
    });

    it("returns stored activities", async () => {
      await Tracker.addActivity("Reading", "Study", 60);
      const activities = await Tracker.getActivities();
      expect(activities).toHaveLength(1);
      expect(activities[0].category).toBe("Study");
    });
  });
});
