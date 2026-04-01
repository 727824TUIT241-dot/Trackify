import { describe, it, expect, vi, beforeEach } from "vitest";
import { ResetManager } from "./resetManager";
import { Storage } from "../storage";
import type { Activity } from "../types";

vi.mock("../storage", () => ({
  Storage: {
    savePreviousDayRecord: vi.fn(),
    saveDailyRecord: vi.fn(),
  },
}));

const mockSavePreviousDayRecord = vi.mocked(Storage.savePreviousDayRecord);
const mockSaveDailyRecord = vi.mocked(Storage.saveDailyRecord);

const sampleActivities: Activity[] = [
  {
    id: "1",
    name: "Reading",
    category: "Study",
    durationMinutes: 60,
    timestamp: "2024-01-15T09:00:00.000Z",
  },
  {
    id: "2",
    name: "YouTube",
    category: "Entertainment",
    durationMinutes: 30,
    timestamp: "2024-01-15T10:00:00.000Z",
  },
];

beforeEach(() => {
  vi.clearAllMocks();
});

describe("ResetManager.reset", () => {
  it("saves current activities to Previous_Day_Record and clears Daily_Record on success", async () => {
    mockSavePreviousDayRecord.mockResolvedValue(undefined);
    mockSaveDailyRecord.mockResolvedValue(undefined);

    const result = await ResetManager.reset(sampleActivities);

    expect(mockSavePreviousDayRecord).toHaveBeenCalledWith(sampleActivities);
    expect(mockSaveDailyRecord).toHaveBeenCalledWith([]);
    expect(result).toEqual({
      success: true,
      message: "Daily data has been reset. Yesterday's data has been saved.",
    });
  });

  it("aborts and preserves Daily_Record when savePreviousDayRecord fails", async () => {
    mockSavePreviousDayRecord.mockRejectedValue(new Error("Storage error"));

    const result = await ResetManager.reset(sampleActivities);

    expect(mockSavePreviousDayRecord).toHaveBeenCalledWith(sampleActivities);
    expect(mockSaveDailyRecord).not.toHaveBeenCalled();
    expect(result).toEqual({
      success: false,
      message: "Reset failed. Your data has not been cleared.",
    });
  });
});
