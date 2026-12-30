import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Building2,
  CircleAlert,
  Flame,
  Handshake,
  Minus,
  Play,
  RotateCcw,
  RouteOff,
  Scissors,
  Sparkles,
  TrendingDown,
  Truck,
  X,
  Zap,
} from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { BASELINE_BUDGET, STRESS_EVENTS, inr, type StressEventKey } from '../../lib/data';
import type { StrategyEval, Status } from '../../lib/engine';
import { DashNote, Metric, PageHeader, Panel, PanelHead, StatusPill, dashBtn, statusStyles } from './ui';
import { SimBadge } from '../ui/Primitives';

const EVENT_ICONS: Record<StressEventKey, typeof Handshake> = {
  partnerDown: Handshake,
  supplierDown: Truck,
  tempLocationDown: Building2,
  transportDown: RouteOff,
  equipmentFail: Flame,
};

const STEPS = [
  'Reading new constraint',
  'Updating the dependency map',
  'Re-checking resource availability',
  'Recalculating cost and time',
  'Re-scoring every strategy',
  'Issuing a new recommendation',
];

const BUDGET_CUT = Math.round(BASELINE_BUDGET * 0.7);
const EVENT_LABEL: Record<StressEventKey, string> = {
  partnerDown: 'Partner restaurant unavailable',
  supplierDown: 'Alternative supplier unavailable',
  tempLocationDown: 'Temporary location inaccessible',
  transportDown: 'Transport disrupted',
  equipmentFail: 'Rented oven failed',
};

type Row = { id: string; short: string; rank: number | null; cost: number; status: Status; score: number };
type Snapshot = {
  topShort: string | null;
  topName: string | null;
  cost: number;
  budget: number;
  active: StressEventKey[];
  cut: boolean;
  rows: Row[];
};

function takeSnapshot(src: { evals: StrategyEval[]; top?: StrategyEval; budget: number; activeEvents: StressEventKey[] }): Snapshot {
  return {
    topShort: src.top?.strategy.short ?? null,
    topName: src.top?.strategy.name ?? null,
    cost: src.top?.cost ?? 0,
    budget: src.budget,
    active: [...src.activeEvents],
    cut: src.budget === BUDGET_CUT,
    rows: src.evals.map((e) => ({ id: e.strategy.id, short: e.strategy.short, rank: e.rank, cost: e.cost, status: e.status, score: e.score })),
  };
}

function explainChange(b: Snapshot, a: Snapshot, topName: string | null): string {
  if (b.topShort === a.topShort) {
    if (!a.topShort) return 'No strategy meets every rule. Raise the budget or remove a constraint.';
    return `${a.topShort} still meets every rule and keeps rank #1. Its score is recalculated against the new constraints.`;
  }
  const oldNow = b.topShort ? a.rows.find((r) => r.short === b.topShort) : undefined;
  const newNow = a.topShort ? a.rows.find((r) => r.short === a.topShort) : undefined;
  let first = '';
  if (b.topShort) {
    if (!oldNow || oldNow.rank === null) {
      first = `${b.topShort} is now infeasible because a rule fails (missing resource or short budget).`;
    } else {
      first = `${b.topShort} drops to rank #${oldNow.rank} with a fit score of ${oldNow.score}.`;
    }
  } else {
    first = 'The earlier constraints blocked every path.';
  }
  const second = newNow && a.topShort ? `${a.topShort}${topName && topName !== a.topShort ? ` (${topName})` : ''} becomes the new top plan with a fit score of ${newNow.score}.` : 'No strategy is feasible now. Raise the budget or remove a constraint.';
  return `${first} ${second}`;
}

function RankArrow({ before, after }: { before: number | null; after: number | null }) {
  if (before === after) return <Minus size={13} className="text-ink/30" />;
  const up = after !== null && (before === null || after < before);
  if (up) return <ArrowUp size={13} className="text-[#3F5A34]" />;
  return <ArrowDown size={13} className="text-coral" />;
}

function SnapshotPanel({ snap, title, eyebrow, dark = false }: { snap: Snapshot; title: string; eyebrow: string; dark?: boolean }) {
  return (
    <div className={`rounded-2xl border p-4 sm:p-5 ${dark ? 'border-white/10 bg-forest text-ivory' : 'border-ink/10 bg-white/55 text-ink'}`}>
      <p className={`font-mono text-[10px] uppercase tracking-[0.18em] ${dark ? 'text-champagne/80' : 'text-copper'}`}>{eyebrow}</p>
      <p className={`mt-1 text-sm font-semibold ${dark ? 'text-ivory' : 'text-ink'}`}>{title}</p>
      {snap.topShort ? (
        <div className="mt-3">
          <p className="text-xl font-medium leading-tight tracking-tight">{snap.topShort}</p>
          <p className={`mt-1 text-xs ${dark ? 'text-ivory/50' : 'text-ink/50'}`}>{snap.topName}</p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div className={`rounded-lg border px-3 py-2 ${dark ? 'border-white/10 bg-white/[0.05]' : 'border-ink/10 bg-white/60'}`}>
              <p className={`font-mono text-[8px] uppercase tracking-[0.14em] ${dark ? 'text-ivory/45' : 'text-ink/40'}`}>Cost</p>
              <p className={`mt-0.5 font-semibold ${dark ? 'text-champagne' : 'text-ink'}`}>{inr(snap.cost)}</p>
            </div>
            <div className={`rounded-lg border px-3 py-2 ${dark ? 'border-white/10 bg-white/[0.05]' : 'border-ink/10 bg-white/60'}`}>
              <p className={`font-mono text-[8px] uppercase tracking-[0.14em] ${dark ? 'text-ivory/45' : 'text-ink/40'}`}>Budget</p>
              <p className={`mt-0.5 font-semibold ${dark ? 'text-champagne' : 'text-ink'}`}>{inr(snap.budget)}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-3 flex items-start gap-2.5">
          <CircleAlert size={16} className="mt-0.5 shrink-0 text-coral" />
          <p className="text-sm leading-relaxed">No strategy meets every rule.</p>
        </div>
      )}
      <ul className={`mt-4 space-y-1.5 border-t pt-3 ${dark ? 'border-white/10' : 'border-ink/10'}`}>
        {[...snap.rows]
          .sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99))
          .map((r) => (
            <li key={r.id} className={`flex items-center justify-between gap-2 text-xs ${dark ? 'text-ivory/70' : 'text-ink/70'}`}>
              <span className="flex min-w-0 items-center gap-2">
                <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border font-mono text-[9px] ${r.rank ? (dark ? 'border-champagne/50 text-champagne' : 'border-ink/20 text-ink') : 'border-coral/40 text-coral'}`}>
                  {r.rank ?? '—'}
                </span>
                <span className="truncate">{r.short}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <span className="font-mono">{inr(r.cost)}</span>
                <StatusPill status={r.status} dark={dark} size="xs" />
              </span>
            </li>
          ))}
      </ul>
    </div>
  );
}

export default function StressTester() {
  const {
    budget,
    events,
    evals,
    top,
    activeEvents,
    toggleEvent,
    clearEvents,
    setBudget,
    resetBudget,
    triggerAlarm,
    toast,
    lite,
  } = useAppStore();

  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(-1);
  const [result, setResult] = useState<{ before: Snapshot; after: Snapshot } | null>(null);
  const [flash, setFlash] = useState(false);
  const timers = useRef<number[]>([]);
  const latest = useRef({ evals, top, budget, activeEvents });
  latest.current = { evals, top, budget, activeEvents };

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  const cutActive = budget === BUDGET_CUT;
  const shockCount = activeEvents.length + (cutActive ? 1 : 0);

  const toggleCut = () => {
    if (running) return;
    if (cutActive) {
      resetBudget();
      toast('Budget restored', `Recovery budget is back to ${inr(BASELINE_BUDGET)}.`, 'gold');
    } else {
      setBudget(BUDGET_CUT);
      toast('Budget cut by 30%', `Recovery budget is now ${inr(BUDGET_CUT)}. Run the simulation to see the new plan.`, 'coral');
    }
  };

  const clearAll = () => {
    if (running) return;
    clearEvents();
    if (cutActive) resetBudget();
    setResult(null);
    toast('Constraints cleared', 'The engine is back to the baseline scenario.', 'sage');
  };

  const run = () => {
    if (running) return;
    if (shockCount === 0) {
      toast('Select at least one shock', 'Turn on one or more shocks above, then run the simulation.', 'coral');
      return;
    }
    clearTimers();
    const before = takeSnapshot(latest.current);
    const delay = lite ? 140 : 650;
    setResult(null);
    setFlash(false);
    setRunning(true);
    setStep(0);
    for (let i = 1; i < STEPS.length; i++) {
      timers.current.push(window.setTimeout(() => setStep(i), i * delay));
    }
    timers.current.push(
      window.setTimeout(() => {
        const after = takeSnapshot(latest.current);
        setResult({ before, after });
        setRunning(false);
        setStep(-1);
        setFlash(true);
        triggerAlarm();
        window.setTimeout(() => setFlash(false), 900);
        if (before.topShort !== after.topShort) {
          toast('Recommendation changed', `${before.topShort ?? 'No plan'} → ${after.topShort ?? 'No feasible plan'}. The plan was re-ranked.`, 'coral');
        } else if (after.topShort) {
          toast('Plan still holds', `${after.topShort} stays on top. Its score was recalculated.`, 'sage');
        } else {
          toast('No feasible plan', 'Every strategy fails a rule now. Raise the budget or remove a constraint.', 'coral');
        }
      }, STEPS.length * delay),
    );
  };

  const beforeTop = result ? result.before : null;
  const afterTop = result ? result.after : null;

  const explanation = useMemo(() => (result ? explainChange(result.before, result.after, top?.strategy.name ?? null) : ''), [result, top]);

  const delta = result ? result.after.cost - result.before.cost : 0;
  const reserveDelta = result
    ? (result.after.budget - result.after.cost) - (result.before.budget - result.before.cost)
    : 0;

  return (
    <div>
      <PageHeader
        eyebrow="Module 06 · Stress Tester"
        title="Break the plan on purpose. Watch it recover."
        desc="Add a second shock on top of the flood: a partner drops out, transport stops, funds fall by 30%. The engine re-runs six steps and shows the new ranking before you commit to a path."
        right={
          <>
            <SimBadge dark />
            {shockCount > 0 && (
              <button type="button" onClick={clearAll} disabled={running} className={dashBtn.ghost}>
                <RotateCcw size={14} /> Clear all
              </button>
            )}
          </>
        }
      />

      {/* controls */}
      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {STRESS_EVENTS.map((ev) => {
          const active = events[ev.key];
          const Icon = EVENT_ICONS[ev.key];
          return (
            <button
              key={ev.key}
              type="button"
              onClick={() => {
                if (running) return;
                toggleEvent(ev.key);
                setResult(null);
              }}
              disabled={running}
              aria-pressed={active}
              className={`group relative flex items-start gap-3 rounded-2xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${
                active
                  ? 'border-coral/60 bg-[#F7E3DE] shadow-[0_14px_36px_-24px_rgba(215,106,88,0.8)]'
                  : 'border-ink/10 bg-[#FAF8F2]/85 hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-lg hover:shadow-ink/5'
              }`}
            >
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border transition ${
                  active ? 'border-coral/50 bg-coral text-white' : 'border-ink/10 bg-white/60 text-copper'
                }`}
              >
                <Icon size={17} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold leading-snug text-ink">{ev.title}</span>
                  <span
                    className={`relative h-5 w-9 shrink-0 rounded-full transition ${active ? 'bg-coral' : 'bg-ink/15'}`}
                    aria-hidden="true"
                  >
                    <span
                      className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${active ? 'left-[18px]' : 'left-0.5'}`}
                    />
                  </span>
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-ink/55">{ev.subtitle}</span>
                <span className={`mt-2 inline-block font-mono text-[9px] uppercase tracking-[0.14em] ${active ? 'text-[#A2382E]' : 'text-ink/35'}`}>
                  {active ? 'Active constraint' : 'Tap to add shock'}
                </span>
              </span>
            </button>
          );
        })}

        {/* budget cut */}
        <button
          type="button"
          onClick={toggleCut}
          disabled={running}
          aria-pressed={cutActive}
          className={`group relative flex items-start gap-3 rounded-2xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${
            cutActive
              ? 'border-coral/60 bg-[#F7E3DE] shadow-[0_14px_36px_-24px_rgba(215,106,88,0.8)]'
              : 'border-ink/10 bg-[#FAF8F2]/85 hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-lg hover:shadow-ink/5'
          }`}
        >
          <span
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border transition ${
              cutActive ? 'border-coral/50 bg-coral text-white' : 'border-ink/10 bg-white/60 text-copper'
            }`}
          >
            <Scissors size={17} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-semibold leading-snug text-ink">Budget cut by 30%</span>
              <span className={`relative h-5 w-9 shrink-0 rounded-full transition ${cutActive ? 'bg-coral' : 'bg-ink/15'}`} aria-hidden="true">
                <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${cutActive ? 'left-[18px]' : 'left-0.5'}`} />
              </span>
            </span>
            <span className="mt-0.5 block text-xs leading-relaxed text-ink/55">
              Available funds fall from {inr(BASELINE_BUDGET)} to {inr(BUDGET_CUT)}.
            </span>
            <span className={`mt-2 inline-block font-mono text-[9px] uppercase tracking-[0.14em] ${cutActive ? 'text-[#A2382E]' : 'text-ink/35'}`}>
              {cutActive ? `Active · budget ${inr(budget)}` : 'Tap to cut funds'}
            </span>
          </span>
        </button>
      </div>

      {/* run bar */}
      <Panel className="mb-5 overflow-hidden">
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-copper">Simulation engine</p>
            <p className="mt-1.5 text-sm leading-relaxed text-ink/70">
              {shockCount === 0
                ? 'No shock selected. Turn on a constraint above to test how the plan survives it.'
                : `${shockCount} shock${shockCount > 1 ? 's' : ''} active. Run the six-step recalculation to see the new plan.`}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {activeEvents.map((k) => (
                <span key={k} className="inline-flex items-center gap-1.5 rounded-full border border-coral/40 bg-coral/10 px-2.5 py-1 text-[11px] text-[#A2382E]">
                  {EVENT_LABEL[k]}
                  <button type="button" onClick={() => { toggleEvent(k); setResult(null); }} disabled={running} aria-label={`Remove ${EVENT_LABEL[k]}`} className="transition hover:text-ink disabled:opacity-40">
                    <X size={11} />
                  </button>
                </span>
              ))}
              {cutActive && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-coral/40 bg-coral/10 px-2.5 py-1 text-[11px] text-[#A2382E]">
                  Budget −30% ({inr(budget)})
                  <button type="button" onClick={toggleCut} disabled={running} aria-label="Remove budget cut" className="transition hover:text-ink disabled:opacity-40">
                    <X size={11} />
                  </button>
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={run}
            disabled={running || shockCount === 0}
            className="inline-flex shrink-0 items-center justify-center gap-2.5 rounded-full bg-champagne px-6 py-4 text-sm font-semibold text-obsidian shadow-[0_16px_40px_-18px_rgba(200,174,120,0.9)] transition hover:bg-[#D8C08C] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {running ? <RotateCcw size={17} className="animate-spin" /> : <Play size={17} />}
            {running ? 'Recalculating…' : result ? 'Run simulation again' : 'Run crisis simulation'}
          </button>
        </div>

        {/* six-step sequence */}
        <AnimatePresence>
          {running && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-ink/10 bg-[#F5F1E7]">
              <ol className="grid gap-0 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-6">
                {STEPS.map((s, i) => {
                  const state = i < step ? 'done' : i === step ? 'active' : 'todo';
                  return (
                    <li key={s} className="relative flex items-center gap-2.5 py-2 sm:py-1.5 lg:flex-col lg:items-start lg:gap-2 lg:pr-3">
                      <span
                        className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border font-mono text-[10px] font-semibold transition ${
                          state === 'active'
                            ? 'border-champagne bg-champagne text-obsidian'
                            : state === 'done'
                              ? 'border-[#6F8F5E]/50 bg-[#6F8F5E] text-white'
                              : 'border-ink/15 bg-white/50 text-ink/35'
                        }`}
                      >
                        {state === 'done' ? '✓' : String(i + 1).padStart(2, '0')}
                      </span>
                      <span className={`text-xs leading-snug ${state === 'active' ? 'font-medium text-ink' : state === 'done' ? 'text-ink/65' : 'text-ink/35'}`}>{s}</span>
                      {state === 'active' && <span className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden rounded-full bg-ink/10 lg:inset-x-3 lg:bottom-auto lg:top-[13px] lg:hidden"><span className="block h-full w-1/2 shimmer" /></span>}
                    </li>
                  );
                })}
              </ol>
            </motion.div>
          )}
        </AnimatePresence>
      </Panel>

      {/* results */}
      <AnimatePresence mode="wait">
        {result && beforeTop && afterTop ? (
          <motion.div
            key={`${result.before.topShort}-${result.after.topShort}-${result.after.cost}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-5"
          >
            <div className={`grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] ${flash ? 'animate-[pulse_0.9s_ease-in-out_1]' : ''}`}>
              <SnapshotPanel snap={beforeTop} title="Plan before the new shock" eyebrow="Before" />

              <div className="hidden items-center justify-center lg:flex">
                <span className="grid h-10 w-10 place-items-center rounded-full border border-champagne bg-champagne/20 text-copper">
                  <ArrowRight size={17} />
                </span>
              </div>

              <div className="relative">
                <SnapshotPanel snap={afterTop} title="Plan after the recalculation" eyebrow="After" dark />
                {result.before.topShort !== result.after.topShort && (
                  <span className="absolute -right-2 -top-2 inline-flex items-center gap-1 rounded-full bg-coral px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-white shadow-lg">
                    <Sparkles size={11} /> Re-planned
                  </span>
                )}
              </div>
            </div>

            {/* ranking change */}
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
              <Panel>
                <PanelHead title="Ranking change" eyebrow="How each strategy moved" />
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-ink/10 font-mono text-[9px] uppercase tracking-[0.14em] text-ink/45">
                        <th className="px-5 py-3 font-medium">Strategy</th>
                        <th className="px-3 py-3 font-medium">Before</th>
                        <th className="px-3 py-3 font-medium">After</th>
                        <th className="px-3 py-3 font-medium">Est. cost</th>
                        <th className="px-3 py-3 font-medium">Score</th>
                        <th className="px-3 py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.after.rows.map((r) => {
                        const b = result.before.rows.find((x) => x.id === r.id);
                        return (
                          <tr key={r.id} className="border-b border-ink/[0.06] last:border-0">
                            <td className="px-5 py-3.5 font-medium text-ink">{r.short}</td>
                            <td className="px-3 py-3.5 font-mono text-ink/60">{b?.rank ? `#${b.rank}` : '—'}</td>
                            <td className="px-3 py-3.5">
                              <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-ink">
                                {r.rank ? `#${r.rank}` : '—'} <RankArrow before={b?.rank ?? null} after={r.rank} />
                              </span>
                            </td>
                            <td className="px-3 py-3.5 font-mono text-ink/70">{inr(r.cost)}</td>
                            <td className="px-3 py-3.5 font-mono text-ink/70">{r.score}</td>
                            <td className="px-3 py-3.5"><StatusPill status={r.status} size="xs" /></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Panel>

              <div className="min-w-0 space-y-5">
                <Panel dark>
                  <PanelHead dark title="Why the plan changed" eyebrow="Plain-language reason" />
                  <div className="p-5">
                    <p className="text-sm leading-relaxed text-ivory/75">{explanation}</p>
                    <ul className="mt-4 space-y-2 border-t border-white/10 pt-3.5 text-xs">
                      {result.after.active.length === 0 && !result.after.cut && (
                        <li className="text-ivory/50">No shock is active on the after state.</li>
                      )}
                      {result.after.active.map((k) => (
                        <li key={k} className="flex items-start gap-2 text-ivory/70">
                          <CircleAlert size={12} className="mt-0.5 shrink-0 text-[#F09A8A]" /> {EVENT_LABEL[k]}
                        </li>
                      ))}
                      {result.after.cut && (
                        <li className="flex items-start gap-2 text-ivory/70">
                          <Scissors size={12} className="mt-0.5 shrink-0 text-[#F09A8A]" /> Budget cut by 30% · {inr(result.after.budget)}
                        </li>
                      )}
                    </ul>
                  </div>
                </Panel>

                <div className="grid grid-cols-2 gap-3">
                  <Metric
                    label="Plan cost change"
                    value={`${delta > 0 ? '+' : delta < 0 ? '−' : ''}${inr(Math.abs(delta))}`}
                    tone={delta > 0 ? 'bad' : delta < 0 ? 'good' : 'default'}
                    sub={result.after.topShort ? 'Difference between the two top plans' : 'No feasible plan after the shock'}
                  />
                  <Metric
                    label="Reserve change"
                    value={`${reserveDelta > 0 ? '+' : reserveDelta < 0 ? '−' : ''}${inr(Math.abs(reserveDelta))}`}
                    tone={reserveDelta < 0 ? 'bad' : reserveDelta > 0 ? 'good' : 'default'}
                    sub="Money left after the top plan"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link to="/app/strategies" className={dashBtn.primary}>
                Review the new ranking <ArrowRight size={14} />
              </Link>
              <Link to="/app/budget" className={dashBtn.ghost}>
                <TrendingDown size={14} /> Adjust the budget
              </Link>
              <Link to="/app/substitution" className={dashBtn.ghost}>
                Change a substitution
              </Link>
            </div>
          </motion.div>
        ) : !running ? (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Panel className="border-dashed">
              <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
                <span className="grid h-12 w-12 place-items-center rounded-full border border-champagne/50 bg-champagne/15 text-copper">
                  <Zap size={20} />
                </span>
                <p className="mt-4 text-base font-medium text-ink">No simulation run yet.</p>
                <p className="mt-1.5 max-w-md text-sm leading-relaxed text-ink/55">
                  Turn on a shock above and press <span className="font-medium text-ink">Run crisis simulation</span>. You will see the plan before and after, and the reason for any change.
                </p>
              </div>
            </Panel>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* status colour legend */}
      <div className="mt-5 flex flex-wrap items-center gap-4 text-[11px] text-ink/50">
        {(['feasible', 'tight', 'infeasible'] as Status[]).map((s) => (
          <span key={s} className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: statusStyles[s].hex }} />
            {s === 'feasible' ? 'Feasible' : s === 'tight' ? 'Feasible · tight margin' : 'Infeasible'}
          </span>
        ))}
      </div>

      <DashNote>
        Stress tests use illustrative sample estimates and deterministic rules. AI reads inputs; rules decide feasibility. Final decisions stay with owners and professionals.
      </DashNote>
    </div>
  );
}
