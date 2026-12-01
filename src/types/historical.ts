export interface HistoricalMonthlyRecord {
  year: number;
  month: number;
  monthLabel: string;
  modisCount: number | null;
  viirsCount: number | null;
  harmonizedCount: number | null;
  anomalyPct: number | null;
}

export type HistoricalMonthlyData = Record<string, HistoricalMonthlyRecord[]>;
