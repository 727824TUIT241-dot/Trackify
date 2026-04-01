import "./ReminderToast.css";

interface ReminderToastProps {
  onDismiss: () => void;
}

export default function ReminderToast({ onDismiss }: ReminderToastProps) {
  return (
    <div className="reminder-toast" role="alert">
      <span className="reminder-icon">⏰</span>
      <div className="reminder-text">
        <strong>Time to log!</strong>
        <p>Don't forget to record your current activity.</p>
      </div>
      <button className="reminder-close" onClick={onDismiss} aria-label="Dismiss reminder">✕</button>
    </div>
  );
}
