import { describe, expect, it } from 'vitest';
import { ALTERNATIVES, BASELINE_BUDGET, NO_EVENTS, defaultSubs } from './data';
import { altCostOf, budgetPlan, computeGraph, evaluateAll, topStrategy } from './engine';
import { readTextEvidence } from './evidence';
import { decodeScenario, encodeScenario } from './share';
import { tamilLabelCount, translate } from './i18n';

const byId = (evals: ReturnType<typeof evaluateAll>, id: string) =>
  evals.find((e) => e.strategy.id === id)!;

describe('rule engine', () => {
  it('marks the expensive repair plan infeasible at the baseline budget', () => {
    const evals = evaluateAll(BASELINE_BUDGET, NO_EVENTS, defaultSubs);
    const s1 = byId(evals, 'S1');
    expect(s1.cost).toBe(240_000);
    expect(s1.status).toBe('infeasible');
    expect(s1.rank).toBeNull();
    expect(s1.reasons.join(' ')).toMatch(/shortfall/i);
  });

  it('prices the substitution alternatives into strategy cost', () => {
    const rent = ALTERNATIVES.find((a) => a.id === 'rent_oven')!;
    const shared = ALTERNATIVES.find((a) => a.id === 'shared_kitchen')!;
    const evals = evaluateAll(BASELINE_BUDGET, NO_EVENTS, defaultSubs);
    expect(byId(evals, 'S2').cost).toBe(117_000 + rent.cost);
    expect(byId(evals, 'S3').cost).toBe(46_000 + shared.cost);
  });

  it('ranks feasible strategies and picks the top one', () => {
    const evals = evaluateAll(BASELINE_BUDGET, NO_EVENTS, defaultSubs);
    const top = topStrategy(evals);
    expect(top).toBeDefined();
    expect(top!.rank).toBe(1);
    const feasible = evals.filter((e) => e.status !== 'infeasible');
    feasible.forEach((e) => {
      expect(e.score).toBeLessThanOrEqual(top!.score + 0.5);
    });
  });

  it('uses cost overrides and falls back to the catalogue value', () => {
    const rent = ALTERNATIVES.find((a) => a.id === 'rent_oven')!;
    expect(altCostOf(rent, {})).toBe(rent.cost);
    expect(altCostOf(rent, { rent_oven: 25_000 })).toBe(25_000);
    const evals = evaluateAll(BASELINE_BUDGET, NO_EVENTS, defaultSubs, { rent_oven: 25_000 });
    expect(byId(evals, 'S2').cost).toBe(117_000 + 25_000);
  });

  it('marks a strategy tight above 88% of the budget', () => {
    const base = evaluateAll(BASELINE_BUDGET, NO_EVENTS, defaultSubs);
    const s3Cost = byId(base, 'S3').cost;
    const tightBudget = Math.ceil(s3Cost / 0.88) - 1;
    const evals = evaluateAll(tightBudget, NO_EVENTS, defaultSubs);
    expect(byId(evals, 'S3').status).toBe('tight');
    const roomy = evaluateAll(Math.ceil(s3Cost / 0.8), NO_EVENTS, defaultSubs);
    expect(byId(roomy, 'S3').status).toBe('feasible');
  });

  it('makes a strategy infeasible when a stress event removes a needed resource', () => {
    const evals = evaluateAll(BASELINE_BUDGET, { ...NO_EVENTS, partnerDown: true }, defaultSubs);
    const s4 = byId(evals, 'S4');
    expect(s4.status).toBe('infeasible');
    expect(s4.missing).toContain('partner');
  });

  it('plans non-essential spend and cuts it by 60% in austerity mode', () => {
    const normal = budgetPlan(BASELINE_BUDGET, 68_000, false);
    const austere = budgetPlan(BASELINE_BUDGET, 68_000, true);
    expect(normal.nonEssential).toBe(34_000);
    expect(austere.nonEssential).toBeLessThan(normal.nonEssential);
    expect(normal.total).toBe(68_000 + normal.nonEssential);
    expect(normal.remaining).toBe(BASELINE_BUDGET - normal.total);
    const custom = budgetPlan(BASELINE_BUDGET, 68_000, false, { relaunch: 20_000 });
    expect(custom.nonEssential).toBe(normal.nonEssential - 15_000 + 20_000);
  });

  it('takes dependency nodes down when the matching event is active', () => {
    const graph = computeGraph({ ...NO_EVENTS, equipmentFail: true }, []);
    expect(graph.cooking.state).toBe('down');
  });
});

describe('evidence reader', () => {
  it('extracts money, equipment and operations from plain text', () => {
    const fields = readTextEvidence(
      'note.txt',
      'Flood water entered the kitchen. The oven and fridge are damaged. Stock lost: 40 kg produce. Online orders stopped. Funds available Rs. 1,80,000',
    );
    expect(fields.crisisType).toBe('Flood');
    expect(fields.damagedEquipment).toContain('oven');
    expect(fields.damagedEquipment).toContain('fridge');
    expect(fields.affectedOps).toContain('online orders');
    expect(fields.availableFunds).toBe('180000');
    expect(fields.lostResources).toMatch(/stock/i);
  });

  it('returns no fields for unrelated text and keeps a short incident note', () => {
    const fields = readTextEvidence('readme.md', 'This is a simple note about the shop.');
    expect(fields.incident).toMatch(/simple note/);
    expect(fields.availableFunds).toBeUndefined();
  });
});

describe('share links', () => {
  it('round-trips a scenario state through base64url', () => {
    const state = {
      v: 1 as const,
      budget: 165_000,
      events: { partnerDown: true },
      subs: { S2: 'borrow_oven', S3: 'shared_kitchen' },
      costOverrides: { rent_oven: 20_000 },
      austerity: true,
    };
    const encoded = encodeScenario(state);
    expect(encoded).not.toMatch(/[+/=]/);
    expect(decodeScenario(encoded)).toEqual(state);
  });

  it('rejects a malformed link', () => {
    expect(decodeScenario('not-a-real-state')).toBeNull();
  });
});

describe('Tamil labels', () => {
  it('translates known labels and falls back to English', () => {
    expect(tamilLabelCount()).toBeGreaterThan(30);
    expect(translate('en', 'Overview')).toBe('Overview');
    expect(translate('ta', 'Overview')).not.toBe('Overview');
    expect(translate('ta', 'Unknown phrase')).toBe('Unknown phrase');
  });
});
