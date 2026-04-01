import { Pie, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from "chart.js";
import type { VisualizerOutput } from "../types";
import "./ChartsPanel.css";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const FALLBACK_COLORS = ["#6c63ff", "#f59e0b", "#ef4444", "#94a3b8"];

interface ChartsPanelProps {
  chartData: VisualizerOutput;
}

export default function ChartsPanel({ chartData }: ChartsPanelProps) {
  if (chartData.isEmpty) {
    return (
      <div className="card charts-panel charts-empty">
        <p className="card-title">Time Distribution</p>
        <div className="charts-empty-body">
          <span>📊</span>
          <p>No data available yet. Log some activities to see your charts.</p>
        </div>
      </div>
    );
  }

  const pieData = {
    labels: chartData.pieChart!.labels,
    datasets: [{
      data: chartData.pieChart!.values,
      backgroundColor: chartData.pieChart!.colors ?? FALLBACK_COLORS,
      borderColor: "#1a1d27",
      borderWidth: 2,
    }],
  };

  const barData = {
    labels: chartData.barChart!.labels,
    datasets: [{
      label: "Minutes",
      data: chartData.barChart!.values,
      backgroundColor: chartData.barChart!.colors ?? FALLBACK_COLORS,
      borderRadius: 6,
      borderSkipped: false,
    }],
  };

  const pieOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: "bottom" as const,
        labels: { color: "#94a3b8", padding: 16, font: { size: 12 } },
      },
    },
  };

  const barOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      title: { display: false },
    },
    scales: {
      x: {
        ticks: { color: "#94a3b8", font: { size: 12 } },
        grid: { color: "#2e3250" },
      },
      y: {
        ticks: { color: "#94a3b8", font: { size: 12 } },
        grid: { color: "#2e3250" },
        title: { display: true, text: "Minutes", color: "#94a3b8" },
      },
    },
  };

  return (
    <div className="card charts-panel">
      <p className="card-title">Time Distribution</p>
      <div className="charts-grid">
        <div className="chart-wrap">
          <p className="chart-label">By Category (Pie)</p>
          <Pie data={pieData} options={pieOptions} />
        </div>
        <div className="chart-wrap">
          <p className="chart-label">By Category (Bar)</p>
          <Bar data={barData} options={barOptions} />
        </div>
      </div>
    </div>
  );
}
