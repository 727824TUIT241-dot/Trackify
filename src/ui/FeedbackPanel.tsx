import type { FeedbackResult } from "../types";
import "./FeedbackPanel.css";

interface FeedbackPanelProps {
  feedback: FeedbackResult;
}

export default function FeedbackPanel({ feedback }: FeedbackPanelProps) {
  const hasContent = feedback.motivationalMessage || feedback.alerts.length > 0;

  return (
    <div className="card feedback-panel">
      <p className="card-title">Feedback & Alerts</p>
      {!hasContent ? (
        <p className="feedback-empty">Log some activities to get feedback.</p>
      ) : (
        <div className="feedback-body">
          {feedback.motivationalMessage && (
            <div className="feedback-message">
              <span className="feedback-msg-icon">💬</span>
              <p>{feedback.motivationalMessage}</p>
            </div>
          )}
          {feedback.alerts.map((alert, i) => (
            <div
              key={i}
              className={`feedback-alert ${alert.includes("social media") ? "alert-warn" : "alert-success"}`}
            >
              <span>{alert.includes("social media") ? "⚠️" : "🏆"}</span>
              <p>{alert}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
