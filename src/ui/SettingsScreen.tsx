import { useState } from "react";
import { ReminderService } from "../subsystems/reminderService";
import "./SettingsScreen.css";

interface SettingsScreenProps {
  reminderInterval: number;
  onIntervalChange: (v: number) => void;
}

export default function SettingsScreen({ reminderInterval, onIntervalChange }: SettingsScreenProps) {
  const [inputVal, setInputVal] = useState(String(reminderInterval));
  const [msg, setMsg] = useState("");
  const [isError, setIsError] = useState(false);

  const handleSave = () => {
    const parsed = parseInt(inputVal, 10);
    const result = ReminderService.setInterval(parsed);
    if (result.error) {
      setMsg(result.error);
      setIsError(true);
      setInputVal("30");
      onIntervalChange(30);
    } else {
      setMsg(`Reminder set to every ${result.intervalMinutes} minutes.`);
      setIsError(false);
      onIntervalChange(result.intervalMinutes);
    }
    setTimeout(() => setMsg(""), 4000);
  };

  return (
    <div className="settings-screen">
      <h1 className="screen-title">Settings</h1>

      <div className="settings-section card">
        <p className="card-title">Reminder Interval</p>
        <p className="settings-desc">
          Trackify will remind you to log your activity at this interval while the app is open.
        </p>
        <div className="settings-row">
          <div className="form-group settings-input-group">
            <label className="form-label" htmlFor="reminder-interval">Interval (minutes)</label>
            <input
              id="reminder-interval"
              className="form-input"
              type="number"
              min="1"
              step="1"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
            />
          </div>
          <button className="btn btn-primary settings-save-btn" onClick={handleSave}>
            Save
          </button>
        </div>
        {msg && (
          <p className={`settings-msg ${isError ? "error" : "success"}`}>{msg}</p>
        )}
        <p className="settings-current">
          Current interval: <strong>{reminderInterval} minutes</strong>
        </p>
      </div>

      <div className="settings-section card">
        <p className="card-title">About Trackify</p>
        <p className="settings-desc">
          Trackify is your personal productivity coach. Log your daily activities, track your
          productivity score, and get motivational feedback to improve your time management habits.
        </p>
        <ul className="settings-features">
          <li>📝 Log activities with name, category, and duration</li>
          <li>📊 Visualize time distribution with pie and bar charts</li>
          <li>🏆 Track your productivity score and status</li>
          <li>📈 Compare today's performance with yesterday</li>
          <li>💬 Get motivational feedback and smart alerts</li>
          <li>⏰ Periodic reminders to keep you on track</li>
        </ul>
      </div>
    </div>
  );
}
