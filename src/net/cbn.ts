// Minimal exact-inference CBN: nodes with discrete states, directed edges,
// CPTs stored as Dirichlet-style counts. v1 assumes evidence nodes are
// clamped to observed states; unobserved parents marginalize uniformly.

export interface CBNNode {
  id: string;
  states: string[];
}

export interface CBNEdge {
  from: string;
  to: string;
}

export interface CBN {
  id: string;
  nodes: CBNNode[];
  edges: CBNEdge[];
  // nodeId -> parentConfigKey -> counts aligned to node.states
  // parentConfigKey: parent state values joined by '|' in edge order
  cptCounts: Record<string, Record<string, number[]>>;
}

export function parentsOf(cbn: CBN, nodeId: string): string[] {
  return cbn.edges.filter((e) => e.to === nodeId).map((e) => e.from);
}

export function configKey(cbn: CBN, nodeId: string, evidence: Record<string, string>): string {
  return parentsOf(cbn, nodeId)
    .map((p) => evidence[p] ?? '*')
    .join('|');
}

// P(node | evidence). If all parents observed: direct CPT row lookup.
// If a parent is unobserved ('*'), marginalize uniformly over its states.
export function infer(cbn: CBN, nodeId: string, evidence: Record<string, string>): Record<string, number> {
  const node = cbn.nodes.find((n) => n.id === nodeId);
  if (!node) throw new Error(`unknown node ${nodeId}`);
  const parents = parentsOf(cbn, nodeId);
  const table = cbn.cptCounts[nodeId];
  if (!table) throw new Error(`no CPT for ${nodeId}`);

  const acc = new Array(node.states.length).fill(0);

  const walk = (idx: number, weight: number, parts: string[]) => {
    if (idx === parents.length) {
      const row = table[parts.join('|')];
      if (row) row.forEach((c, i) => (acc[i] += weight * c));
      return;
    }
    const p = parents[idx];
    const pNode = cbn.nodes.find((n) => n.id === p);
    const observed = evidence[p];
    if (observed !== undefined && observed !== '*') {
      walk(idx + 1, weight, [...parts, observed]);
    } else if (pNode) {
      for (const s of pNode.states) walk(idx + 1, weight / pNode.states.length, [...parts, s]);
    }
  };
  walk(0, 1, []);

  const total = acc.reduce((a, b) => a + b, 0) || 1;
  const dist: Record<string, number> = {};
  node.states.forEach((s, i) => (dist[s] = acc[i] / total));
  return dist;
}

export function argmax(dist: Record<string, number>): string {
  let best = '';
  let bestP = -1;
  for (const [s, p] of Object.entries(dist)) if (p > bestP) { bestP = p; best = s; }
  return best;
}

// Online Dirichlet update: increment the count of `outcome` in the CPT row
// matching the evidence's parent configuration.
export function updateCpt(cbn: CBN, nodeId: string, evidence: Record<string, string>, outcome: string): void {
  const node = cbn.nodes.find((n) => n.id === nodeId);
  if (!node) throw new Error(`unknown node ${nodeId}`);
  const idx = node.states.indexOf(outcome);
  if (idx < 0) throw new Error(`unknown state ${outcome} for ${nodeId}`);
  const key = configKey(cbn, nodeId, evidence);
  const table = (cbn.cptCounts[nodeId] ??= {});
  const row = (table[key] ??= new Array<number>(node.states.length).fill(1));
  row[idx] += 1;
}
