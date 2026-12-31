/* ------------------------------------------------------------------
   ALTURA — deterministic rule engine ("AI reads. Rules decide.")
   Feasibility, ranking and budget allocation are calculated with
   plain rules so every result can be explained and reproduced.
------------------------------------------------------------------- */

import {
  ALTERNATIVES,
  COST_CATEGORY_LABELS,
  GRAPH_EDGES,
  GRAPH_NODES,
  RESOURCE_FAILURE_TEXT,
  RESOURCE_LABELS,
  STRATEGIES,
  type Alternative,
  type CostCategory,
  type Events,
  type ResourceKey,
  type Strategy,
  type StrategyId,
  type StressEventKey,
} from './data';

export type Subs = Record<'S2' | 'S3', string>;

export type Status = 'feasible' | 'tight' | 'infeasible';

export const STATUS_LABEL: Record<Status, string> = {
  feasible: 'Feasible',
  tight: 'Feasible · tight margin',
  infeasible: 'Infeasible',
};

export type StrategyEval = {
  strategy: Strategy;
  alt?: Alternative;
  cost: number;
  days: number;
  coverage: number;
  status: Status;
  missing: ResourceKey[];
  shortfall: number;
  reasons: string[];
  score: number;
  rank: number | null;
  split: Record<CostCategory, number>;
  totalSplit: number;
};

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

export function baseResourceSet(events: Events): Set<ResourceKey> {
  const avail = new Set<ResourceKey>(['partner', 'supplier_alt', 'temp_location', 'transport', 'utilities']);
  if (events.partnerDown) avail.delete('partner');
  if (events.supplierDown) avail.delete('supplier_alt');
  if (events.tempLocationDown) avail.delete('temp_location');
  if (events.transportDown) avail.delete('transport');
  return avail;
}

export function altRequirementFails(alt: Alternative | undefined, events: Events): ResourceKey[] {
  if (!alt) return [];
  const base = baseResourceSet(events);
  // 'equipment_rental' failing is handled by the strategy needs check below.
  const provided: ResourceKey[] = ['equipment_rental', 'equipment_borrow', 'shared_kitchen', 'outsourced_prep'];
  return alt.requires.filter((r) => !base.has(r) && !provided.includes(r));
}

function availabilityWithSubs(events: Events): Set<ResourceKey> {
  const avail = baseResourceSet(events);
  avail.add('shared_kitchen');
  avail.add('outsourced_prep');
  avail.add('equipment_borrow');
  if (!events.equipmentFail) avail.add('equipment_rental');
  return avail;
}

export type CostOverrides = Record<string, number>;

export function altCostOf(alt: Alternative, overrides: CostOverrides = {}): number {
  const o = overrides[alt.id];
  return typeof o === 'number' && Number.isFinite(o) && o >= 0 ? o : alt.cost;
}

export function evaluateAll(budget: number, events: Events, subs: Subs, overrides: CostOverrides = {}): StrategyEval[] {
  const avail = availabilityWithSubs(events);

  const evals: StrategyEval[] = STRATEGIES.map((strategy) => {
    const alt = strategy.substitutionGroup ? ALTERNATIVES.find((a) => a.id === subs[strategy.id as 'S2' | 'S3']) : undefined;
    const cost = strategy.baseCost + (alt ? altCostOf(alt, overrides) : 0);
    const needs: ResourceKey[] = [...strategy.requires, ...(alt ? [alt.provides] : []), ...(alt ? alt.requires : [])];
    const missing = Array.from(new Set(needs.filter((r) => !avail.has(r) || altRequirementFails(alt, events).includes(r))));
    const shortfall = Math.max(0, cost - budget);

    const reasons: string[] = [];
    missing.forEach((r) => reasons.push(RESOURCE_FAILURE_TEXT[r] + ' → ' + RESOURCE_LABELS[r].toLowerCase() + ' needed'));
    if (shortfall > 0) reasons.push(`Budget shortfall of ₹${shortfall.toLocaleString('en-IN')}`);

    let status: Status;
    if (missing.length > 0 || shortfall > 0) status = 'infeasible';
    else if (cost > budget * 0.88) status = 'tight';
    else status = 'feasible';

    if (status !== 'infeasible') {
      reasons.unshift('All required resources are available');
      if (status === 'tight') reasons.push('Uses more than 88% of available funds — very little reserve left');
      else reasons.push('Fits the recovery budget with a reserve left');
    }

    const split: Record<CostCategory, number> = { ...strategy.split };
    if (alt) split[alt.category] += altCostOf(alt, overrides);
    const totalSplit = (Object.keys(split) as CostCategory[]).reduce((s, k) => s + split[k], 0);

    const headroom = clamp(1 - cost / Math.max(budget, 1));
    const speed = clamp(1 - Math.min(strategy.days, 30) / 30);
    const score = Math.round(100 * (0.45 * (strategy.coverage / 100) + 0.25 * speed + 0.2 * headroom + 0.1 * (1 - strategy.risk)));

    return {
      strategy,
      alt,
      cost,
      days: strategy.days,
      coverage: strategy.coverage,
      status,
      missing,
      shortfall,
      reasons,
      score,
      rank: null,
      split,
      totalSplit,
    };
  });

  const ranked = [...evals]
    .filter((e) => e.status !== 'infeasible')
    .sort((a, b) => (a.status === b.status ? b.score - a.score : a.status === 'feasible' ? -1 : 1));
  ranked.forEach((e, i) => {
    const target = evals.find((x) => x.strategy.id === e.strategy.id);
    if (target) target.rank = i + 1;
  });

  return evals;
}

export function topStrategy(evals: StrategyEval[]): StrategyEval | undefined {
  return evals.filter((e) => e.rank !== null).sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99))[0];
}

export function recommendationReason(e: StrategyEval | undefined): string {
  if (!e) return 'No strategy meets every constraint right now. Remove a stress event or raise the recovery budget.';
  const bits = [`covers ${e.coverage}% of operations in ${e.days} ${e.days === 1 ? 'day' : 'days'}`];
  if (e.rank === 1) bits.unshift('Highest rule-based fit score');
  return `${bits.join(' and ')}. Cost ${'₹' + e.cost.toLocaleString('en-IN')}.`;
}

/* ------------------------- budget planning -------------------------- */

export type NonEssentialKey = 'relaunch' | 'branding' | 'overtime' | 'loyalty';

export const NON_ESSENTIAL: { key: NonEssentialKey; label: string; amount: number; note: string }[] = [
  { key: 'relaunch', label: 'Relaunch marketing', amount: 15_000, note: 'Local flyers, social posts and opening offers' },
  { key: 'branding', label: 'Menu & brand refresh', amount: 8_000, note: 'New menus, signage and packaging design' },
  { key: 'overtime', label: 'Staff overtime', amount: 6_000, note: 'Extra shifts during the move' },
  { key: 'loyalty', label: 'Loyalty discounts', amount: 5_000, note: 'Win-back offers for regular customers' },
];

export type BudgetPlan = {
  essential: number;
  nonEssential: number;
  nonEssentialItems: { key: NonEssentialKey; label: string; amount: number; note: string }[];
  total: number;
  remaining: number;
  overBudget: boolean;
};

export function budgetPlan(budget: number, essential: number, austerity: boolean, overrides: CostOverrides = {}): BudgetPlan {
  const items = NON_ESSENTIAL.map((i) => {
    const base = overrides[i.key] !== undefined && Number.isFinite(overrides[i.key]) && overrides[i.key] >= 0 ? overrides[i.key] : i.amount;
    return { ...i, amount: austerity ? Math.round(base * 0.4) : base };
  });
  const nonEssential = items.reduce((s, i) => s + i.amount, 0);
  const total = essential + nonEssential;
  return { essential, nonEssential, nonEssentialItems: items, total, remaining: budget - total, overBudget: total > budget };
}

/* ----------------------- dependency graph helpers -------------------- */

export type NodeState = 'ok' | 'risk' | 'down';

export function downstreamOf(id: string): Set<string> {
  const seen = new Set<string>();
  const queue = [id];
  while (queue.length) {
    const cur = queue.shift()!;
    GRAPH_EDGES.filter((e) => e.source === cur).forEach((e) => {
      if (!seen.has(e.target)) {
        seen.add(e.target);
        queue.push(e.target);
      }
    });
  }
  return seen;
}

export function upstreamOf(id: string): Set<string> {
  const seen = new Set<string>();
  const queue = [id];
  while (queue.length) {
    const cur = queue.shift()!;
    GRAPH_EDGES.filter((e) => e.target === cur).forEach((e) => {
      if (!seen.has(e.source)) {
        seen.add(e.source);
        queue.push(e.source);
      }
    });
  }
  return seen;
}

export type NodeVisual = {
  id: string;
  state: NodeState;
  simulated: boolean;
};

export function computeGraph(events: Events, simulated: string[]): Record<string, NodeVisual> {
  const result: Record<string, NodeVisual> = {};
  const simDownstream = new Set<string>();
  simulated.forEach((id) => {
    simDownstream.add(id);
    downstreamOf(id).forEach((d) => simDownstream.add(d));
  });

  GRAPH_NODES.forEach((n) => {
    let state: NodeState = n.data.base;
    const evKey: StressEventKey | undefined = n.data.eventKey;
    if (evKey && events[evKey]) state = 'down';
    if (simDownstream.has(n.id)) state = 'down';
    result[n.id] = { id: n.id, state, simulated: simDownstream.has(n.id) };
    return state;
  });
  return result;
}

export function affectedOperationLabels(simulated: string[], events: Events): string[] {
  const graph = computeGraph(events, simulated);
  return GRAPH_NODES.filter((n) => n.data.kind === 'operation' && graph[n.id]?.state === 'down').map((n) => n.data.label);
}

export function totalAvailableOps(graph: Record<string, NodeVisual>): { up: number; total: number } {
  const ops = GRAPH_NODES.filter((n) => n.data.kind === 'operation');
  return { up: ops.filter((o) => graph[o.id]?.state !== 'down').length, total: ops.length };
}

export { COST_CATEGORY_LABELS, RESOURCE_FAILURE_TEXT };
export type { StrategyId };
