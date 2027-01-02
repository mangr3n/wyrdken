import { describe, expect, it } from 'vitest';
import { buildEcosystemHealthCBN, TARGET_NODE } from '../src/net/ecosystem-health.js';
import { argmax, infer, updateCpt } from '../src/net/cbn.js';
import { backlogTrend, evidenceFromObservation } from '../src/net/evidence.js';
import type { Observation } from '../src/observe/types.js';

const FULL_EVIDENCE = { mail_load: 'light', blocked_load: 'none', cycle_lag: 'many', activity: 'active' };

describe('ecosystem-health CBN', () => {
  it('predicts a distribution over target states', () => {
    const cbn = buildEcosystemHealthCBN();
    const dist = infer(cbn, TARGET_NODE, FULL_EVIDENCE);
    const sum = Object.values(dist).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(1);
    expect(argmax(dist)).toBeTruthy();
  });

  it('updates CPT toward observed outcome', () => {
    const cbn = buildEcosystemHealthCBN();
    const before = infer(cbn, TARGET_NODE, FULL_EVIDENCE);
    for (let i = 0; i < 10; i++) updateCpt(cbn, TARGET_NODE, FULL_EVIDENCE, 'growing');
    const after = infer(cbn, TARGET_NODE, FULL_EVIDENCE);
    expect(after['growing']).toBeGreaterThan(before['growing']);
  });
});

function obsWith(actionable: number, epoch: number): Observation {
  return {
    ts: new Date(epoch).toISOString(),
    epoch,
    repos: [{
      name: 'r', path: '/tmp/r', schedule: [], duties: [],
      inbox: { new: actionable },
      questionsOpen: 0, questionsAnswered: 0,
      commits24h: 0, dirty: false,
    }],
  };
}

describe('evidence + scoring', () => {
  it('bands actionable mail into mail_load', () => {
    expect(evidenceFromObservation(obsWith(0, 0)).mail_load).toBe('clear');
    expect(evidenceFromObservation(obsWith(3, 0)).mail_load).toBe('light');
    expect(evidenceFromObservation(obsWith(9, 0)).mail_load).toBe('heavy');
  });

  it('bands backlog delta into trend', () => {
    expect(backlogTrend(obsWith(5, 0), obsWith(2, 1))).toBe('shrinking');
    expect(backlogTrend(obsWith(5, 0), obsWith(8, 1))).toBe('growing');
    expect(backlogTrend(obsWith(5, 0), obsWith(6, 1))).toBe('stable');
  });
});
