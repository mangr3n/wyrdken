export type Interval = 'hourly' | 'daily' | 'weekly' | 'monthly';

export interface DutySchedule {
  duty: string;
  interval: Interval;
  day?: string; // ISO dow 1-7 for weekly, dom 1-31 for monthly; 'first'|'last'
  gate: string; // HH:MM, default 09:00
}

export interface DutyState extends DutySchedule {
  lastRun?: string; // 'YYYY-MM-DD HH:MM' or 'YYYY-MM-DD'
  overdue: boolean;
  neverRun: boolean;
}

export interface RepoSnapshot {
  name: string;
  path: string;
  schedule: DutySchedule[];
  duties: DutyState[];
  inbox: Record<string, number>; // mail status -> count
  questionsOpen: number;
  questionsAnswered: number;
  lastCommitAt?: string; // ISO
  commits24h: number;
  dirty: boolean;
  ahead?: number; // commits ahead of upstream
}

export interface Observation {
  ts: string; // ISO
  epoch: number;
  repos: RepoSnapshot[];
}
