import { useState } from "react";
import { Tracker } from "../subsystems/tracker";
import { Analyzer } from "../subsystems/analyzer";
import { Storage } from "../storage";
import type { Activity } from "../types";
import ActivityList from "./ActivityList";
import "./LogScreen.css";

interface LogScreenProps {
  activities: Activity[];
  onActivityAdded: () => void;
}

const CATEGORY_GROUPS = [
  { label: "Productive", options: ["Study", "Work", "Exercise", "Reading", "Personal Development", "Meetings", "Learning"] },
  { label: "Neutral", options: ["Break", "Sleep", "Idle"] },
  { label: "Unproductive", options: ["Social Media", "Entertainment"] },
  { label: "Other", options: ["Other"] },
] as const;

function toDateStr(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function formatDisplayDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    weekday: "long", month: "long", day: "numeric", year: "numeric",
  });
}

export default function LogScreen({ activities, onActivityAdded }: LogScreenProps) {
  const today = toDateStr(new Date());

  const [date, setDate] = useState(today);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>("");
  const [customCategory, setCustomCategory] = useState("");
  const [duration, setDuration] = useState("");
  const [errors, setErrors] = useState<{ name?: string; category?: string; duration?: string; date?: string }>({});
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // Activities shown in the list depend on selected date
  const [pastActivities, setPastActivities] = useState<Activity[] | null>(null);
  const [loadingPast, setLoadingPast] = useState(false);

  const isPastDate = date !== today;
  const isOther = category === "Other";

  async function handleDateChange(newDate: string) {
    setDate(newDate);
    setSuccessMsg("");
    if (newDate === today) {
      setPastActivities(null);
      return;
    }
    setLoadingPast(true);
    const existing = await Storage.loadHistoricalRecord(newDate);
    setPastActivities(existing ?? []);
    setLoadingPast(false);
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSuccessMsg("");

    // Validate date — must not be in the future
    if (date > today) {
      setErrors({ date: "Cannot log activities for a future date." });
      return;
    }

    setLoading(true);

    const activityName = name.trim() || (isOther && customCategory.trim() ? customCategory.trim() : name);
    const durationNum = parseInt(duration, 10);

    if (isPastDate) {
      // Validate manually before writing to history
      if (!activityName) {
        setErrors({ name: "Activity name cannot be empty." });
        setLoading(false);
        return;
      }
      if (!category || !CATEGORY_GROUPS.flatMap((g) => g.options).includes(category as never)) {
        setErrors({ category: "Please select a valid category." });
        setLoading(false);
        return;
      }
      if (!Number.isInteger(durationNum) || durationNum <= 0) {
        setErrors({ duration: "Duration must be a positive whole number of minutes." });
        setLoading(false);
        return;
      }

      const newActivity: Activity = {
        id: crypto.randomUUID(),
        name: activityName,
        category: category as Activity["category"],
        durationMinutes: durationNum,
        timestamp: new Date(date + "T12:00:00").toISOString(),
      };

      const existing = (await Storage.loadHistoricalRecord(date)) ?? [];
      const updated = [...existing, newActivity];
      await Storage.saveHistoricalRecord(date, updated);

      // Recompute and re-save the score for that day
      const score = Analyzer.analyze(updated).score;
      setPastActivities(updated);
      setLoading(false);
      setName("");
      setCategory("");
      setCustomCategory("");
      setDuration("");
      setSuccessMsg(`"${newActivity.name}" logged for ${formatDisplayDate(date)} (score: ${score.toFixed(1)}%).`);
      onActivityAdded(); // refresh insights heatmap
      setTimeout(() => setSuccessMsg(""), 4000);
    } else {
      // Today — use existing Tracker
      const result = await Tracker.addActivity(activityName, category, durationNum);
      setLoading(false);

      if (!result.success && result.error) {
        if (result.error.includes("name")) setErrors({ name: result.error });
        else if (result.error.includes("category")) setErrors({ category: result.error });
        else setErrors({ duration: result.error });
        return;
      }

      setName("");
      setCategory("");
      setCustomCategory("");
      setDuration("");
      setSuccessMsg(`"${result.activity!.name}" logged successfully.`);
      onActivityAdded();
      setTimeout(() => setSuccessMsg(""), 3000);
    }
  };

  const displayedActivities = isPastDate ? (pastActivities ?? []) : activities;
  const listTitle = isPastDate
    ? `Activities for ${formatDisplayDate(date)} (${displayedActivities.length})`
    : `Today's Activities (${activities.length})`;

  return (
    <div className="log-screen">
      <h1 className="screen-title">Log Activity</h1>

      <div className="log-layout">
        <section className="card log-form-card">
          <p className="card-title">New Entry</p>
          <form onSubmit={handleSubmit} className="log-form" noValidate>

            {/* Date picker */}
            <div className="form-group">
              <label className="form-label" htmlFor="activity-date">Date</label>
              <input
                id="activity-date"
                className={`form-input ${errors.date ? "error" : ""}`}
                type="date"
                max={today}
                value={date}
                onChange={(e) => handleDateChange(e.target.value)}
              />
              {errors.date && <span className="form-error">{errors.date}</span>}
              {isPastDate && (
                <span className="log-past-badge">
                  📅 Logging for past date: {formatDisplayDate(date)}
                </span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="activity-name">Activity Name</label>
              <input
                id="activity-name"
                className={`form-input ${errors.name ? "error" : ""}`}
                type="text"
                placeholder="e.g. Reading textbook"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="activity-category">Category</label>
              <select
                id="activity-category"
                className={`form-select ${errors.category ? "error" : ""}`}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">Select a category…</option>
                {CATEGORY_GROUPS.map((group) => (
                  <optgroup key={group.label} label={group.label}>
                    {group.options.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
              {errors.category && <span className="form-error">{errors.category}</span>}
            </div>

            {isOther && (
              <div className="form-group">
                <label className="form-label" htmlFor="custom-category">Custom Label (optional)</label>
                <input
                  id="custom-category"
                  className="form-input"
                  type="text"
                  placeholder="e.g. Volunteering"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                />
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="activity-duration">Duration (minutes)</label>
              <input
                id="activity-duration"
                className={`form-input ${errors.duration ? "error" : ""}`}
                type="number"
                min="1"
                step="1"
                placeholder="e.g. 45"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
              {errors.duration && <span className="form-error">{errors.duration}</span>}
            </div>

            {successMsg && <p className="log-success">{successMsg}</p>}

            <button type="submit" className="btn btn-primary log-submit" disabled={loading}>
              {loading ? "Logging…" : isPastDate ? `Log for ${date}` : "Log Activity"}
            </button>
          </form>
        </section>

        <section className="card log-list-card">
          <p className="card-title">{listTitle}</p>
          {loadingPast ? (
            <div className="log-past-loading">Loading…</div>
          ) : (
            <ActivityList activities={displayedActivities} />
          )}
        </section>
      </div>
    </div>
  );
}
