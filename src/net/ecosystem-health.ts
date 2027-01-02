import type { CBN } from './cbn.js';

// The first CBN: cogex ecosystem health.
//
// Structure is SEEDED (semiurgic extraction, 2026-01-02): four evidence
// nodes fan into one target. Parameters are TRAINED — CPTs start near-
// uniform with weak directional biases and are updated from scored
// predictions (kept/slipped) via online Dirichlet updates.
//
// Target: backlog_trend — direction of actionable mail (new+ready) over
// the next ~24h. Chosen because it is downstream of the evidence,
// observable later, and not a re-encoding of the inputs.

export const ECOSYSTEM_HEALTH_ID = 'ecosystem-health-v1';

export const TARGET_NODE = 'backlog_trend';
export const TARGET_STATES = ['shrinking', 'stable', 'growing'];

const EVIDENCE_NODES = [
  { id: 'mail_load', states: ['clear', 'light', 'heavy'] },
  { id: 'blocked_load', states: ['none', 'few', 'many'] },
  { id: 'cycle_lag', states: ['none', 'some', 'many'] },
  { id: 'activity', states: ['quiet', 'light', 'active'] },
];

const PARENT_IDS = EVIDENCE_NODES.map((n) => n.id);

// Weak seeded biases — the genome. Training dominates after a few
// scored predictions; these exist so early forecasts aren't uniform noise.
function seedCounts(evidence: Record<string, string>): number[] {
  // returns [shrinking, stable, growing] counts
  let s = 2, m = 2, g = 2;
  if (evidence.activity === 'active') s += 1;
  if (evidence.activity === 'quiet') g += 1;
  if (evidence.cycle_lag === 'many') g += 1;
  if (evidence.blocked_load === 'many') g += 1;
  if (evidence.mail_load === 'clear') s += 1;
  return [s, m, g];
}

export function buildEcosystemHealthCBN(): CBN {
  const cptCounts: CBN['cptCounts'] = { [TARGET_NODE]: {} };
  const table = cptCounts[TARGET_NODE];
  const enumerate = (idx: number, parts: string[], out: string[][]) => {
    if (idx === PARENT_IDS.length) { out.push(parts); return; }
    for (const s of EVIDENCE_NODES[idx].states) enumerate(idx + 1, [...parts, s], out);
  };
  const configs: string[][] = [];
  enumerate(0, [], configs);
  for (const parts of configs) {
    const evidence: Record<string, string> = {};
    PARENT_IDS.forEach((id, i) => (evidence[id] = parts[i]));
    table[parts.join('|')] = seedCounts(evidence);
  }
  return {
    id: ECOSYSTEM_HEALTH_ID,
    nodes: [...EVIDENCE_NODES.map((n) => ({ ...n })), { id: TARGET_NODE, states: [...TARGET_STATES] }],
    edges: PARENT_IDS.map((p) => ({ from: p, to: TARGET_NODE })),
    cptCounts,
  };
}
