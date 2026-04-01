import type { Screen } from "../App";
import "./Nav.css";

interface NavProps {
  screen: Screen;
  onNavigate: (s: Screen) => void;
}

const tabs: { id: Screen; label: string; icon: string }[] = [
  { id: "log",      label: "Log Activity", icon: "✏️" },
  { id: "report",   label: "Report",       icon: "📊" },
  { id: "insights", label: "Insights",     icon: "🔍" },
  { id: "settings", label: "Settings",     icon: "⚙️" },
];

export default function Nav({ screen, onNavigate }: NavProps) {
  return (
    <header className="nav">
      <div className="nav-inner">
        <div className="nav-brand">
          <span className="nav-logo">📊</span>
          <span className="nav-name">Trackify</span>
        </div>
        <nav className="nav-tabs">
          {tabs.map((t) => (
            <button
              key={t.id}
              className={`nav-tab ${screen === t.id ? "active" : ""}`}
              onClick={() => onNavigate(t.id)}
            >
              <span className="nav-tab-icon">{t.icon}</span>
              <span className="nav-tab-label">{t.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
