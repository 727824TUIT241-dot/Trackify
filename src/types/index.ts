// Shared TypeScript types and interfaces for Trackify Smart Productivity Analyzer

export type Category =
  | "Study"
  | "Work"
  | "Exercise"
  | "Reading"
  | "Personal Development"
  | "Meetings"
  | "Learning"
  | "Social Media"
  | "Entertainment"
  | "Break"
  | "Sleep"
  | "Idle"
  | "Other";

// Categories that count toward productive time
export const PRODUCTIVE_CATEGORIES: Category[] = [
  "Study", "Work", "Exercise", "Reading", "Personal Development", "Meetings", "Learning",
];

// Categories that count toward unproductive time
export const UNPRODUCTIVE_CATEGORIES: Category[] = [
  "Social Media", "Entertainment",
];

export const ALL_CATEGORIES: Category[] = [
  "Study", "Work", "Exercise", "Reading", "Personal Development",
  "Meetings", "Learning", "Social Media", "Entertainment",
  "Break", "Sleep", "Idle", "Other",
];

export interface Activity {
  id: string; // UUID v4
  name: string; // trimmed, non-empty
  category: Category;
  durationMinutes: number; // positive integer
  timestamp: string; // ISO 8601
}

export interface AddActivityResult {
  success: boolean;
  error?: string;
  activity?: Activity;
}

export interface TimeBreakdown {
  [category: string]: number; // per-category totals
  total: number;
  productiveTime: number;
  unproductiveTime: number;
}

export type ProductivityStatus =
  | "Highly Productive"
  | "Moderately Productive"
  | "Low Productivity"
  | "Very Unproductive";

export interface ProductivityResult {
  score: number; // 0–100, one decimal place
  status: ProductivityStatus;
  breakdown: TimeBreakdown;
}

export type ComparisonIndicator =
  | "improvement"
  | "decline"
  | "neutral"
  | "no-data";

export interface ComparisonResult {
  indicator: ComparisonIndicator;
  difference: number; // positive = improvement, negative = decline, 0 = neutral
  message: string;
}

export interface FeedbackResult {
  motivationalMessage: string | null;
  alerts: string[];
}

export interface ChartData {
  labels: string[];
  values: number[];
  colors?: string[];
}

export interface VisualizerOutput {
  pieChart: ChartData | null;
  barChart: ChartData | null;
  isEmpty: boolean;
}

export interface ReminderConfig {
  intervalMinutes: number; // positive integer; defaults to 30
}

export interface ResetResult {
  success: boolean;
  message: string;
}
