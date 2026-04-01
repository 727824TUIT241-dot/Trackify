import type { ReminderConfig } from "../types";

const DEFAULT_INTERVAL_MINUTES = 30;

// Alias global timer functions to avoid naming conflict with the service's setInterval method
const _setInterval = (fn: () => void, ms: number) => window.setInterval(fn, ms);
const _clearInterval = (id: ReturnType<typeof window.setInterval>) =>
  window.clearInterval(id);

export interface ReminderSetIntervalResult extends ReminderConfig {
  error?: string;
}

export const ReminderService = {
  _timerId: null as ReturnType<typeof window.setInterval> | null,
  _config: { intervalMinutes: DEFAULT_INTERVAL_MINUTES } as ReminderConfig,

  start(config: ReminderConfig, onReminder: () => void): void {
    this.stop();
    this._config = config;
    const intervalMs = config.intervalMinutes * 60 * 1000;
    this._timerId = _setInterval(onReminder, intervalMs);
  },

  stop(): void {
    if (this._timerId !== null) {
      _clearInterval(this._timerId);
      this._timerId = null;
    }
  },

  setInterval(intervalMinutes: number): ReminderSetIntervalResult {
    if (!Number.isInteger(intervalMinutes) || intervalMinutes <= 0) {
      this._config = { intervalMinutes: DEFAULT_INTERVAL_MINUTES };
      return {
        intervalMinutes: DEFAULT_INTERVAL_MINUTES,
        error: "Invalid interval. Reminder set to default 30 minutes.",
      };
    }
    this._config = { intervalMinutes };
    return { intervalMinutes };
  },
};
