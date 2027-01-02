import type { Observation } from '../observe/types.js';

// Evidence mapping: RepoSnapshot facts -> CBN evidence node states.
// Thresholds are seeded guesses; parameter training tunes the CPTs,
// and threshold revision is a semiurgic act (steward audit), not learning.

export type Evidence = {
  mail_load: string;      // clear | light | heavy
  blocked_load: string;   // none | few | many
  cycle_lag: string;      // none | some | many
  activity: string;       // quiet | light | active
} & Record<string, string>;

export function actionableMail(obs: Observation): number {
  return obs.repos.reduce((a, r) => a + (r.inbox['new'] ?? 0) + (r.inbox['ready'] ?? 0), 0);
}

export function blockedLoad(obs: Observation): number {
  return obs.repos.reduce(
    (a, r) => a + (r.inbox['blocked'] ?? 0) + r.questionsOpen,
    0,
  );
}

export function overdueDuties(obs: Observation): number {
  return obs.repos.reduce((a, r) => a + r.duties.filter((d) => d.overdue).length, 0);
}

export function totalCommits24h(obs: Observation): number {
  return obs.repos.reduce((a, r) => a + r.commits24h, 0);
}

export function evidenceFromObservation(obs: Observation): Evidence {
  const mail = actionableMail(obs);
  const blocked = blockedLoad(obs);
  const lag = overdueDuties(obs);
  const commits = totalCommits24h(obs);
  return {
    mail_load: mail === 0 ? 'clear' : mail <= 4 ? 'light' : 'heavy',
    blocked_load: blocked === 0 ? 'none' : blocked <= 3 ? 'few' : 'many',
    cycle_lag: lag === 0 ? 'none' : lag <= 3 ? 'some' : 'many',
    activity: commits <= 4 ? 'quiet' : commits <= 14 ? 'light' : 'active',
  };
}

// Actual backlog trend between two observations, in actionable-mail count.
export function backlogTrend(t1: Observation, t2: Observation): string {
  const delta = actionableMail(t2) - actionableMail(t1);
  if (delta <= -2) return 'shrinking';
  if (delta >= 2) return 'growing';
  return 'stable';
}
