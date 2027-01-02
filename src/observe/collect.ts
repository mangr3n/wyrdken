import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import type { DutySchedule, DutyState, Interval, Observation, RepoSnapshot } from './types.js';

const INTERVAL_SECONDS: Record<Interval, number> = {
  hourly: 3600,
  daily: 86400,
  weekly: 604800,
  monthly: 2592000, // fixed 30d approximation, same as schedule-run.sh
};

const PROJECTS_DIR = join(homedir(), 'CascadeProjects');

function git(repoPath: string, args: string[]): string | undefined {
  try {
    return execFileSync('git', ['-C', repoPath, ...args], {
      encoding: 'utf8',
      timeout: 5000,
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return undefined;
  }
}

function frontmatterStatus(file: string): string | undefined {
  const head = readFileSync(file, 'utf8').split('\n').slice(0, 15).join('\n');
  const m = head.match(/^status:\s*(\S+)/m);
  return m?.[1];
}

function parseScheduleLine(line: string): DutySchedule | undefined {
  const cleaned = line.replace(/#.*$/, '').trim().replace(/\s+/g, ' ');
  if (!cleaned) return undefined;
  const [duty, intervalRaw, ...rest] = cleaned.split(' ');
  if (!duty || !(intervalRaw in INTERVAL_SECONDS)) return undefined;
  const interval = intervalRaw as Interval;
  let day: string | undefined;
  let gate = '09:00';
  for (const tok of rest) {
    if (/^[0-9]{2}:[0-9]{2}$/.test(tok)) gate = tok;
    else if (/^[0-9]+$/.test(tok) || tok === 'first' || tok === 'last') {
      if (day !== undefined) return undefined; // malformed: two day tokens
      day = tok;
    } else return undefined;
  }
  return { duty, interval, day, gate };
}

function expectedDay(interval: Interval, day: string, now: Date): number | undefined {
  let d = day;
  if (d === 'first') d = '1';
  else if (d === 'last') {
    if (interval === 'weekly') d = '7';
    else if (interval === 'monthly') d = String(new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate());
    else return undefined;
  }
  const n = Number(d);
  if (interval === 'weekly') return n >= 1 && n <= 7 ? n : undefined;
  if (interval === 'monthly') return n >= 1 && n <= 31 ? n : undefined;
  return undefined;
}

function parseLedgerLastRuns(ledgerPath: string): Map<string, string> {
  const map = new Map<string, string>();
  if (!existsSync(ledgerPath)) return map;
  for (const line of readFileSync(ledgerPath, 'utf8').split('\n')) {
    if (!line.startsWith('|')) continue;
    const cells = line.split('|').map((c) => c.trim());
    // | duty | last-run | receipt |
    if (cells.length >= 4 && cells[1] && cells[2]) map.set(cells[1], cells[2]);
  }
  return map;
}

function isOverdue(sched: DutySchedule, lastRun: string | undefined, now: Date): { overdue: boolean; neverRun: boolean } {
  // Day gate
  if (sched.day !== undefined) {
    const exp = expectedDay(sched.interval, sched.day, now);
    if (exp === undefined) return { overdue: false, neverRun: false };
    const actual = sched.interval === 'weekly' ? now.getDay() || 7 : now.getDate();
    if (actual !== exp) return { overdue: false, neverRun: false };
  }
  if (!lastRun) return { overdue: true, neverRun: true };
  const m = lastRun.match(/^(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2}))?/);
  if (!m) return { overdue: true, neverRun: false };
  const lastEpoch = new Date(m[1] + (m[2] ? `T${m[2]}:00` : 'T00:00:00')).getTime();
  const overdue = now.getTime() - lastEpoch >= INTERVAL_SECONDS[sched.interval] * 1000
    && now.toTimeString().slice(0, 5) >= sched.gate;
  return { overdue, neverRun: false };
}

function collectRepo(repoPath: string, now: Date): RepoSnapshot | undefined {
  const agentDir = join(repoPath, '.agent');
  const schedPath = join(agentDir, 'schedule');
  if (!existsSync(schedPath)) return undefined;
  const name = repoPath.split('/').pop()!;

  const schedule = readFileSync(schedPath, 'utf8')
    .split('\n')
    .map(parseScheduleLine)
    .filter((s): s is DutySchedule => s !== undefined);

  const lastRuns = parseLedgerLastRuns(join(agentDir, 'ledger.md'));
  const duties: DutyState[] = schedule.map((s) => {
    const lastRun = lastRuns.get(s.duty);
    const { overdue, neverRun } = isOverdue(s, lastRun, now);
    return { ...s, lastRun, overdue, neverRun };
  });

  const inbox: Record<string, number> = {};
  const inboxDir = join(agentDir, 'inbox');
  if (existsSync(inboxDir)) {
    for (const f of readdirSync(inboxDir)) {
      if (!f.endsWith('.md')) continue;
      const status = frontmatterStatus(join(inboxDir, f)) ?? 'unknown';
      inbox[status] = (inbox[status] ?? 0) + 1;
    }
  }

  const qDir = join(agentDir, 'questions');
  let questionsOpen = 0, questionsAnswered = 0;
  if (existsSync(qDir)) {
    for (const f of readdirSync(qDir)) {
      if (!f.endsWith('.md') || f === 'README.md') continue;
      const status = frontmatterStatus(join(qDir, f));
      if (status === 'answered') questionsAnswered++;
      else questionsOpen++; // 'open', missing, or anything else = still awaiting steward
    }
  }

  const lastIso = git(repoPath, ['log', '-1', '--format=%cI']);
  const commits24h = Number(git(repoPath, ['rev-list', '--count', '--since=24 hours', 'HEAD']) ?? '0');
  const dirty = (git(repoPath, ['status', '--porcelain']) ?? '').length > 0;
  const aheadStr = git(repoPath, ['rev-list', '--count', '@{u}..HEAD']);
  const ahead = aheadStr !== undefined ? Number(aheadStr) : undefined;

  return {
    name, path: repoPath, schedule, duties, inbox,
    questionsOpen, questionsAnswered,
    lastCommitAt: lastIso || undefined,
    commits24h: Number.isFinite(commits24h) ? commits24h : 0,
    dirty, ahead,
  };
}

export function collectObservation(projectsDir = PROJECTS_DIR, now = new Date()): Observation {
  const repos: RepoSnapshot[] = [];
  for (const entry of readdirSync(projectsDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
    const snap = collectRepo(join(projectsDir, entry.name), now);
    if (snap) repos.push(snap);
  }
  return { ts: now.toISOString(), epoch: now.getTime(), repos };
}
