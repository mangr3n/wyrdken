import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CBN } from '../net/cbn.js';
import { argmax, infer, updateCpt } from '../net/cbn.js';
import { buildEcosystemHealthCBN, TARGET_NODE } from '../net/ecosystem-health.js';
import { backlogTrend, evidenceFromObservation, type Evidence } from '../net/evidence.js';
import type { Observation } from '../observe/types.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const DATA_DIR = join(ROOT, 'data');
const OBS_PATH = join(DATA_DIR, 'observations.jsonl');
const PRED_PATH = join(DATA_DIR, 'predictions.jsonl');
const CBN_PATH = join(DATA_DIR, 'cbn.json');

export const RESOLVE_AFTER_MS = 24 * 3600 * 1000;

function ensureDataDir() {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
}

export function appendObservation(obs: Observation) {
  ensureDataDir();
  appendFileSync(OBS_PATH, JSON.stringify(obs) + '\n');
}

export function readObservations(): Observation[] {
  if (!existsSync(OBS_PATH)) return [];
  return readFileSync(OBS_PATH, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((l) => JSON.parse(l) as Observation);
}

export function loadCBN(): CBN {
  if (existsSync(CBN_PATH)) return JSON.parse(readFileSync(CBN_PATH, 'utf8')) as CBN;
  return buildEcosystemHealthCBN();
}

export function storeCBN(cbn: CBN) {
  ensureDataDir();
  writeFileSync(CBN_PATH, JSON.stringify(cbn, null, 2) + '\n');
}

interface PredictionRecord {
  type: 'prediction';
  id: string;
  ts: string;
  epoch: number;
  evidence: Evidence;
  dist: Record<string, number>;
  map: string;
}

interface ResolutionRecord {
  type: 'resolution';
  id: string;
  ts: string;
  epoch: number;
  actual: string;
  verdict: 'kept' | 'slipped';
  delta: number;
}

type LedgerLine = PredictionRecord | ResolutionRecord;

function appendLedger(line: LedgerLine) {
  ensureDataDir();
  appendFileSync(PRED_PATH, JSON.stringify(line) + '\n');
}

function readLedger(): LedgerLine[] {
  if (!existsSync(PRED_PATH)) return [];
  return readFileSync(PRED_PATH, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((l) => JSON.parse(l) as LedgerLine);
}

export function makePrediction(obs: Observation, cbn: CBN): PredictionRecord {
  const evidence = evidenceFromObservation(obs);
  const dist = infer(cbn, TARGET_NODE, evidence);
  const map = argmax(dist);
  const rec: PredictionRecord = {
    type: 'prediction',
    id: `${obs.epoch}-${Math.random().toString(36).slice(2, 8)}`,
    ts: obs.ts,
    epoch: obs.epoch,
    evidence,
    dist,
    map,
  };
  appendLedger(rec);
  return rec;
}

export interface ScoreResult {
  resolved: number;
  kept: number;
  slipped: number;
  pending: number;
}

// Resolve pending predictions whose 24h window has elapsed, update the
// target CPT toward the observed outcome, and persist the CBN.
export function scorePredictions(obs: Observation, cbn: CBN): ScoreResult {
  const ledger = readLedger();
  const predictions = ledger.filter((l): l is PredictionRecord => l.type === 'prediction');
  const resolutions = new Map(
    ledger.filter((l): l is ResolutionRecord => l.type === 'resolution').map((r) => [r.id, r]),
  );
  const observations = readObservations();

  let resolved = 0, kept = 0, slipped = 0, pending = 0;
  let cbnDirty = false;

  for (const p of predictions) {
    if (resolutions.has(p.id)) continue;
    const outcome = observations.find((o) => o.epoch >= p.epoch + RESOLVE_AFTER_MS);
    if (!outcome) { pending++; continue; }

    // Reconstruct the observation at prediction time: latest obs at/before p.epoch
    const base = [...observations].reverse().find((o) => o.epoch <= p.epoch) ?? observations[0];
    const actual = backlogTrend(base, outcome);
    const verdict = actual === p.map ? 'kept' : 'slipped';
    const delta = actionableMailFor(outcome) - actionableMailFor(base);

    appendLedger({
      type: 'resolution', id: p.id, ts: outcome.ts, epoch: outcome.epoch,
      actual, verdict, delta,
    } satisfies ResolutionRecord);
    resolutions.set(p.id, { type: 'resolution', id: p.id, ts: outcome.ts, epoch: outcome.epoch, actual, verdict, delta });

    // Learn: update target CPT row for the prediction-time evidence config.
    updateCpt(cbn, TARGET_NODE, p.evidence, actual);
    cbnDirty = true;
    resolved++; verdict === 'kept' ? kept++ : slipped++;
  }

  if (cbnDirty) storeCBN(cbn);
  return { resolved, kept, slipped, pending };
}

function actionableMailFor(obs: Observation): number {
  return obs.repos.reduce((a, r) => a + (r.inbox['new'] ?? 0) + (r.inbox['ready'] ?? 0), 0);
}
