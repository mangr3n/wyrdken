#!/usr/bin/env node
import { collectObservation } from './observe/collect.js';
import { evidenceFromObservation } from './net/evidence.js';
import { infer } from './net/cbn.js';
import { TARGET_NODE } from './net/ecosystem-health.js';
import {
  appendObservation,
  loadCBN,
  makePrediction,
  readObservations,
  scorePredictions,
} from './learn/predictions.js';

const cmd = process.argv[2];

function latestObservation() {
  const obs = readObservations();
  return obs.length ? obs[obs.length - 1] : undefined;
}

switch (cmd) {
  case 'observe': {
    const obs = collectObservation();
    appendObservation(obs);
    const repos = obs.repos.length;
    const overdue = obs.repos.reduce((a, r) => a + r.duties.filter((d) => d.overdue).length, 0);
    const actionable = obs.repos.reduce((a, r) => a + (r.inbox['new'] ?? 0) + (r.inbox['ready'] ?? 0), 0);
    console.log(`observed ${repos} repos, ${overdue} overdue duties, ${actionable} actionable mail @ ${obs.ts}`);
    break;
  }

  case 'evidence': {
    const obs = latestObservation() ?? collectObservation();
    console.log(JSON.stringify(evidenceFromObservation(obs), null, 2));
    break;
  }

  case 'predict': {
    const obs = collectObservation();
    appendObservation(obs);
    const cbn = loadCBN();
    const evidence = evidenceFromObservation(obs);
    const dist = infer(cbn, TARGET_NODE, evidence);
    const rec = makePrediction(obs, cbn);
    console.log(`evidence: ${JSON.stringify(evidence)}`);
    console.log(`forecast: ${JSON.stringify(dist)}`);
    console.log(`map: ${rec.map} (id ${rec.id})`);
    break;
  }

  case 'score': {
    const obs = collectObservation();
    appendObservation(obs);
    const cbn = loadCBN();
    const result = scorePredictions(obs, cbn);
    console.log(`resolved ${result.resolved} (kept ${result.kept}, slipped ${result.slipped}), pending ${result.pending}`);
    break;
  }

  case 'status': {
    const obsCount = readObservations().length;
    const cbn = loadCBN();
    const rows = Object.values(cbn.cptCounts[TARGET_NODE] ?? {}).reduce((a, r) => a + r.length, 0);
    console.log(`observations: ${obsCount}`);
    console.log(`cbn: ${cbn.id}, ${cbn.nodes.length} nodes, ${rows} CPT cells`);
    break;
  }

  default:
    console.log('usage: wyrdken <observe|evidence|predict|score|status>');
    process.exit(cmd ? 1 : 0);
}
