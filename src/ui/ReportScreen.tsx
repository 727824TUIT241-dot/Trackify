import { useState } from "react";
import type { ProductivityResult, ComparisonResult, FeedbackResult, VisualizerOutput, ResetResult } from "../types";
import ScorePanel from "./ScorePanel";
import ChartsPanel from "./ChartsPanel";
import ComparisonPanel from "./ComparisonPanel";
import FeedbackPanel from "./FeedbackPanel";
import "./ReportScreen.css";

interface ReportScreenProps {
  analysisResult: ProductivityResult;
  comparison: ComparisonResult;
  feedback: FeedbackResult;
  chartData: VisualizerOutput;
  onReset: () => Promise<ResetResult | undefined>;
}

export default function ReportScreen({
  analysisResult,
  comparison,
  feedback,
  chartData,
  onReset,
}: ReportScreenProps) {
  const [resetMsg, setResetMsg] = useState("");
  const [resetting, setResetting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleReset = async () => {
    if (!confirmReset) { setConfirmReset(true); return; }
    setResetting(true);
    setConfirmReset(false);
    const result = await onReset();
    setResetting(false);
    if (result) {
      setResetMsg(result.message);
      setTimeout(() => setResetMsg(""), 4000);
    }
  };

  return (
    <div className="report-screen">
      <div className="report-header">
        <h1 className="screen-title">Today's Report</h1>
        <div className="reset-area">
          {resetMsg && <span className={`reset-msg ${resetMsg.includes("failed") ? "error" : "success"}`}>{resetMsg}</span>}
          {confirmReset && (
            <span className="reset-confirm-text">Are you sure?</span>
          )}
          <button
            className={`btn ${confirmReset ? "btn-danger" : "btn-ghost"}`}
            onClick={handleReset}
            disabled={resetting}
          >
            {resetting ? "Resetting…" : confirmReset ? "Confirm Reset" : "Reset Day"}
          </button>
          {confirmReset && (
            <button className="btn btn-ghost" onClick={() => setConfirmReset(false)}>
              Cancel
            </button>
          )}
        </div>
      </div>

      <div className="report-grid">
        <ScorePanel result={analysisResult} />
        <ComparisonPanel comparison={comparison} />
        <FeedbackPanel feedback={feedback} />
        <ChartsPanel chartData={chartData} />
      </div>
    </div>
  );
}
