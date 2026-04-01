import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { ReminderService } from "./reminderService";

describe("ReminderService", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // Reset internal state before each test
    ReminderService.stop();
    ReminderService._config = { intervalMinutes: 30 };
  });

  afterEach(() => {
    ReminderService.stop();
    vi.useRealTimers();
  });

  // --- start / default interval ---

  describe("start - default interval (30 minutes)", () => {
    it("fires callback after 30 minutes with default config", () => {
      const onReminder = vi.fn();
      ReminderService.start({ intervalMinutes: 30 }, onReminder);

      vi.advanceTimersByTime(29 * 60 * 1000);
      expect(onReminder).not.toHaveBeenCalled();

      vi.advanceTimersByTime(1 * 60 * 1000);
      expect(onReminder).toHaveBeenCalledTimes(1);
    });

    it("fires callback multiple times at 30-minute intervals", () => {
      const onReminder = vi.fn();
      ReminderService.start({ intervalMinutes: 30 }, onReminder);

      vi.advanceTimersByTime(90 * 60 * 1000);
      expect(onReminder).toHaveBeenCalledTimes(3);
    });
  });

  // --- start / custom valid interval ---

  describe("start - custom valid interval", () => {
    it("fires callback at the configured interval (15 minutes)", () => {
      const onReminder = vi.fn();
      ReminderService.start({ intervalMinutes: 15 }, onReminder);

      vi.advanceTimersByTime(14 * 60 * 1000);
      expect(onReminder).not.toHaveBeenCalled();

      vi.advanceTimersByTime(1 * 60 * 1000);
      expect(onReminder).toHaveBeenCalledTimes(1);
    });

    it("fires callback at the configured interval (60 minutes)", () => {
      const onReminder = vi.fn();
      ReminderService.start({ intervalMinutes: 60 }, onReminder);

      vi.advanceTimersByTime(59 * 60 * 1000);
      expect(onReminder).not.toHaveBeenCalled();

      vi.advanceTimersByTime(1 * 60 * 1000);
      expect(onReminder).toHaveBeenCalledTimes(1);
    });
  });

  // --- stop ---

  describe("stop", () => {
    it("prevents further callbacks after stop()", () => {
      const onReminder = vi.fn();
      ReminderService.start({ intervalMinutes: 30 }, onReminder);

      vi.advanceTimersByTime(30 * 60 * 1000);
      expect(onReminder).toHaveBeenCalledTimes(1);

      ReminderService.stop();

      vi.advanceTimersByTime(60 * 60 * 1000);
      expect(onReminder).toHaveBeenCalledTimes(1); // no additional calls
    });

    it("stop() is safe to call when no timer is active", () => {
      expect(() => ReminderService.stop()).not.toThrow();
    });
  });

  // --- setInterval ---

  describe("setInterval - valid positive integer", () => {
    it("returns the configured interval for a valid value", () => {
      const result = ReminderService.setInterval(45);
      expect(result.intervalMinutes).toBe(45);
      expect(result.error).toBeUndefined();
    });

    it("updates internal config for a valid value", () => {
      ReminderService.setInterval(20);
      expect(ReminderService._config.intervalMinutes).toBe(20);
    });
  });

  describe("setInterval - invalid: zero", () => {
    it("falls back to 30 and returns error message for zero", () => {
      const result = ReminderService.setInterval(0);
      expect(result.intervalMinutes).toBe(30);
      expect(result.error).toBe(
        "Invalid interval. Reminder set to default 30 minutes."
      );
    });
  });

  describe("setInterval - invalid: negative", () => {
    it("falls back to 30 and returns error message for negative value", () => {
      const result = ReminderService.setInterval(-10);
      expect(result.intervalMinutes).toBe(30);
      expect(result.error).toBe(
        "Invalid interval. Reminder set to default 30 minutes."
      );
    });
  });

  describe("setInterval - invalid: decimal", () => {
    it("falls back to 30 and returns error message for decimal value", () => {
      const result = ReminderService.setInterval(1.5);
      expect(result.intervalMinutes).toBe(30);
      expect(result.error).toBe(
        "Invalid interval. Reminder set to default 30 minutes."
      );
    });

    it("falls back to 30 and returns error message for 0.5", () => {
      const result = ReminderService.setInterval(0.5);
      expect(result.intervalMinutes).toBe(30);
      expect(result.error).toBe(
        "Invalid interval. Reminder set to default 30 minutes."
      );
    });
  });
});
