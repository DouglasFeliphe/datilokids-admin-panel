import type { Assessment } from './assessment.model';

export interface DashboardWeekBar {
  label: string;
  count: number;
}

export interface DashboardMedal {
  emoji: string;
  title: string;
  subtitle: string;
}

export interface Dashboard {
  id: number;
  activeNow: number;
  students: number;
  avgPpm: number;
  avgAccuracy: number;
  weekBars: DashboardWeekBar[];
  recent: Assessment[];
  latestMedal: DashboardMedal | null;
}
