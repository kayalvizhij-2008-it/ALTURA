import { useMemo, useState } from 'react';
import { ArrowRightLeft, BookmarkPlus, Check, Trash2 } from 'lucide-react';
import { useAppStore, type ScenarioState, type ScenarioSnapshot } from '../../store/AppStore';
import { STRESS_EVENTS, inr } from '../../lib/data';
import { evaluateAll, topStrategy, type StrategyEval } from '../../lib/engine';
import { DashNote, PageHeader, Panel, PanelHead, StatusPill, dashBtn, inputCls, labelCls } from './ui';
import { SimBadge } from '../ui/Primitives';

type Side = { key: string; label: string; state: ScenarioState; evals: StrategyEval[]; top: StrategyEval | undefined };

function fromSnapshot(s: ScenarioSnapshot): Side {
  const evals = evaluateAll(s.state.budget, s.state.events, s.state.subs, s.state.costOverrides);
  return { key: s.id, label: s.name, state: s.state, evals, top: topStrategy(evals) };
}

function shocksText(state: ScenarioState): string {
  const active = STRESS_EVENTS.filter((e) => state.events[e.key]).map((e) => e.title);
  return active.length ? active.join(', ') : 'None';
}

export default function Compare() {
  const { snapshots, saveSnapshot, deleteSnapshot, currentScenario, applyScenario, toast, budget, events, subs, costOverrides, austerity } = useAppStore();
  const [name, setName] = useState('');
  const [leftKey, setLeftKey] = useState('current');
  const [rightKey, setRightKey] = useState<string>(snapshots[0]?.id ?? 'current');

  const current = useMemo<Side>(() => {
    const evals = evaluateAll(budget, events, subs, costOverrides);
    return { key: 'current', label: 'Current state', state: { budget, events, subs, costOverrides, austerity }, evals, top: topStrategy(evals) };
  }, [budget, events, subs, costOverrides, austerity]);

  const options: Side[] = [current, ...snapshots.map(fromSnapshot)];
  const pick = (key: string) => options.find((o) => o.key === key) ?? current;
  const left = pick(leftKey);
  const right = pick(rightKey === left.key ? (left.key === 'current' ? snapshots[0]?.id ?? 'current' : 'current') : rightKey);

  const save = () => {
    const snap = saveSnapshot(name || `Scenario ${snapshots.length + 1}`);
    setName('');
    if (rightKey === 'current') setRightKey(snap.id);
    toast('Scenario saved', `"${snap.name}" is stored in this browser and ready to compare.`, 'sage');
  };

  const rows: { label: string; a: string; b: string; changed: boolean }[] = [
    { label: 'Recovery budget', a: inr(left.state.budget), b: inr(right.state.budget), changed: left.state.budget !== right.state.budget },
    { label: 'Top plan', a: left.top?.strategy.short ?? 'None feasible', b: right.top?.strategy.short ?? 'None feasible', changed: (left.top?.strategy.id ?? null) !== (right.top?.strategy.id ?? null) },
    { label: 'Top plan cost', a: left.top ? inr(left.top.cost) : '—', b: right.top ? inr(right.top.cost) : '—', changed: (left.top?.cost ?? 0) !== (right.top?.cost ?? 0) },
    { label: 'Top plan fit score', a: left.top ? String(left.top.score) : '—', b: right.top ? String(right.top.score) : '—', changed: (left.top?.score ?? 0) !== (right.top?.score ?? 0) },
    { label: 'Feasible strategies', a: `${left.evals.filter((e) => e.status !== 'infeasible').length} of 4`, b: `${right.evals.filter((e) => e.status !== 'infeasible').length} of 4`, changed: left.evals.filter((e) => e.status !== 'infeasible').length !== right.evals.filter((e) => e.status !== 'infeasible').length },
    { label: 'Active shocks', a: shocksText(left.state), b: shocksText(right.state), changed: shocksText(left.state) !== shocksText(right.state) },
    { label: 'Non-essential spend', a: left.state.austerity ? 'Trimmed 60%' : 'Full', b: right.state.austerity ? 'Trimmed 60%' : 'Full', changed: left.state.austerity !== right.state.austerity },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Module 09 · Scenario Compare"
        title="Two futures, side by side."
        desc="Save the current budget, shocks and substitutions as a scenario. Pick two scenarios to compare ranking, cost and coverage on one screen. Snapshots stay in this browser."
        right={<SimBadge dark />}
      />

      <Panel className="mb-5">
        <PanelHead title="Save the current state" eyebrow="Snapshots are limited to 8" />
        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1">
            <label htmlFor="snap-name" className={labelCls}>
              Scenario name
            </label>
            <input
              id="snap-name"
              value={name}
              maxLength={40}
              onChange={(e) => setName(e.target.value)}
              placeholder={`Scenario ${snapshots.length + 1}`}
              className={inputCls}
            />
          </div>
          <button type="button" onClick={save} className={dashBtn.primary}>
            <BookmarkPlus size={15} /> Save current scenario
          </button>
        </div>
        {snapshots.length > 0 && (
          <ul className="grid gap-2 border-t border-ink/10 p-4 sm:grid-cols-2">
            {snapshots.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-2 rounded-xl border border-ink/10 bg-white/55 px-3.5 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{s.name}</p>
                  <p className="mt-0.5 text-[11px] text-ink/55">
                    {inr(s.state.budget)} · {new Date(s.savedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      applyScenario(s.state);
                      toast('Scenario loaded', `"${s.name}" is now the active state.`, 'gold');
                    }}
                    className="rounded-full border border-ink/15 bg-white/60 px-3 py-1.5 text-[11px] font-medium text-ink transition hover:border-ink/30"
                  >
                    Load
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSnapshot(s.id)}
                    className="rounded-full p-1.5 text-ink/45 transition hover:bg-coral/10 hover:text-[#A2382E]"
                    aria-label={`Delete ${s.name}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <div className="mb-5 grid gap-4 sm:grid-cols-2">
        {[
          { label: 'Scenario A', value: leftKey, set: setLeftKey, id: 'cmp-left' },
          { label: 'Scenario B', value: rightKey, set: setRightKey, id: 'cmp-right' },
        ].map((sel) => (
          <Panel key={sel.id} className="p-4">
            <label htmlFor={sel.id} className={labelCls}>
              {sel.label}
            </label>
            <select id={sel.id} value={sel.value} onChange={(e) => sel.set(e.target.value)} className={inputCls}>
              {options.map((o) => (
                <option key={o.key} value={o.key}>
                  {o.label}
                </option>
              ))}
            </select>
          </Panel>
        ))}
      </div>

      <Panel className="overflow-hidden">
        <PanelHead
          title="Side-by-side comparison"
          eyebrow={`${left.label} vs ${right.label}`}
          action={
            <button
              type="button"
              onClick={() => {
                setLeftKey(rightKey);
                setRightKey(leftKey);
              }}
              className={dashBtn.ghost}
            >
              <ArrowRightLeft size={14} /> Swap
            </button>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-xs">
            <thead>
              <tr className="border-b border-ink/10 font-mono text-[9px] uppercase tracking-[0.14em] text-ink/45">
                <th className="px-5 py-3 font-medium">Measure</th>
                <th className="px-4 py-3 font-medium">{left.label}</th>
                <th className="px-4 py-3 font-medium">{right.label}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-b border-ink/[0.06] last:border-0">
                  <td className="px-5 py-3.5 font-medium text-ink/70">{r.label}</td>
                  <td className={`px-4 py-3.5 ${r.changed ? 'font-medium text-ink' : 'text-ink/65'}`}>{r.a}</td>
                  <td className={`px-4 py-3.5 ${r.changed ? 'font-semibold text-copper' : 'text-ink/65'}`}>{r.b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel className="mt-5 overflow-hidden">
        <PanelHead title="Every strategy, both scenarios" eyebrow="Est. cost · rank · status" />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead>
              <tr className="border-b border-ink/10 font-mono text-[9px] uppercase tracking-[0.14em] text-ink/45">
                <th className="px-5 py-3 font-medium">Strategy</th>
                <th className="px-4 py-3 font-medium">{left.label}</th>
                <th className="px-4 py-3 font-medium">{right.label}</th>
                <th className="px-4 py-3 font-medium">Change</th>
              </tr>
            </thead>
            <tbody>
              {left.evals.map((le) => {
                const re = right.evals.find((e) => e.strategy.id === le.strategy.id);
                if (!re) return null;
                const rankChanged = le.rank !== re.rank;
                const costChanged = le.cost !== re.cost;
                return (
                  <tr key={le.strategy.id} className="border-b border-ink/[0.06] last:border-0">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-ink">{le.strategy.short}</p>
                      <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink/40">{le.strategy.id}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-mono text-ink/75">{inr(le.cost)} · {le.rank ? `#${le.rank}` : '—'}</p>
                      <span className="mt-1 inline-block"><StatusPill status={le.status} size="xs" /></span>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className={`font-mono ${costChanged ? 'font-semibold text-copper' : 'text-ink/75'}`}>{inr(re.cost)} · {re.rank ? `#${re.rank}` : '—'}</p>
                      <span className="mt-1 inline-block"><StatusPill status={re.status} size="xs" /></span>
                    </td>
                    <td className="px-4 py-3.5">
                      {rankChanged || costChanged ? (
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-copper">
                          <Check size={12} /> {rankChanged ? 'Rank changed' : 'Cost changed'}
                        </span>
                      ) : (
                        <span className="text-[11px] text-ink/40">Same</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <DashNote />
    </div>
  );
}
