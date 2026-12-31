import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Info, RotateCcw, Wallet } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { ALTERNATIVES, COST_CATEGORY_LABELS, STRATEGIES, inr, type CostCategory } from '../../lib/data';
import { NON_ESSENTIAL, altCostOf } from '../../lib/engine';
import { DashNote, PageHeader, Panel, PanelHead, dashBtn, inputCls } from './ui';
import { SimBadge } from '../ui/Primitives';

function CostInput({ id, value, onChange }: { id: string; value: number; onChange: (v: number) => void }) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  return (
    <div className="flex items-center gap-1.5 rounded-lg border border-ink/15 bg-white/70 px-2.5 py-1.5 focus-within:border-copper focus-within:ring-2 focus-within:ring-champagne/40">
      <span className="text-xs text-ink/50">₹</span>
      <input
        id={id}
        inputMode="numeric"
        value={text}
        onChange={(e) => {
          const raw = e.target.value.replace(/[^0-9]/g, '').slice(0, 7);
          setText(raw);
          onChange(Number(raw || 0));
        }}
        className="w-24 bg-transparent text-right font-mono text-sm text-ink outline-none"
        aria-label="Cost in rupees"
      />
    </div>
  );
}

export default function Catalogue() {
  const { costOverrides, setCostOverride, resetCostOverrides, evals, toast } = useAppStore();

  const effectiveAlt = (id: string) => {
    const alt = ALTERNATIVES.find((a) => a.id === id)!;
    return altCostOf(alt, costOverrides);
  };
  const effectiveNonEssential = (key: string) => {
    const base = NON_ESSENTIAL.find((i) => i.key === key)!.amount;
    return costOverrides[key] !== undefined ? costOverrides[key] : base;
  };
  const changed = Object.keys(costOverrides).length;
  const quoteTotal = ALTERNATIVES.reduce((s, a) => s + effectiveAlt(a.id), 0);

  return (
    <div>
      <PageHeader
        eyebrow="Module 10 · Cost Catalogue"
        title="Use your own quotes. The rules respond at once."
        desc="Every price in this prototype is a sample estimate. Replace an equipment, kitchen or relaunch cost with a real quote from a supplier. The engine re-prices every strategy and re-ranks them. All values are still estimates, not offers."
        right={
          <>
            <SimBadge dark />
            {changed > 0 && (
              <button
                type="button"
                onClick={() => {
                  resetCostOverrides();
                  toast('Catalogue reset', 'Every cost is back to the sample estimate.', 'gold');
                }}
                className={dashBtn.ghost}
              >
                <RotateCcw size={14} /> Reset {changed} change{changed === 1 ? '' : 's'}
              </button>
            )}
          </>
        }
      />

      <div className="mb-5 flex items-start gap-3 rounded-xl border border-champagne/50 bg-champagne/15 p-4 text-xs leading-relaxed text-ink/70">
        <Info size={15} className="mt-0.5 shrink-0 text-copper" />
        <p>
          Editing a cost changes the ranking only. It does not change feasibility rules, coverage or time. Get written quotes from suppliers and a professional before you commit money. Final decisions stay with owners and professionals.
        </p>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          <Panel>
            <PanelHead title="Alternative resource quotes" eyebrow="Changes the cost of S2 and S3 plans" />
            <div className="divide-y divide-ink/[0.07]">
              {ALTERNATIVES.map((alt) => {
                const value = effectiveAlt(alt.id);
                const base = alt.cost;
                return (
                  <div key={alt.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink">{alt.name}</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-ink/55">
                        {alt.strategyId} plan · {alt.category} · sample estimate {inr(base)}
                        {value !== base && <span className="ml-1 font-medium text-copper">· changed by {value > base ? '+' : '−'}{inr(Math.abs(value - base))}</span>}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <label htmlFor={`cost-${alt.id}`} className="sr-only">
                        {alt.name} cost
                      </label>
                      <CostInput id={`cost-${alt.id}`} value={value} onChange={(v) => setCostOverride(alt.id, v === base ? null : v)} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>

          <Panel>
            <PanelHead title="Non-essential recovery spend" eyebrow="Used by the Survival Budget plan" />
            <div className="divide-y divide-ink/[0.07]">
              {NON_ESSENTIAL.map((item) => {
                const value = effectiveNonEssential(item.key);
                return (
                  <div key={item.key} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink">{item.label}</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-ink/55">
                        {item.note} · sample estimate {inr(item.amount)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <label htmlFor={`cost-${item.key}`} className="sr-only">
                        {item.label} cost
                      </label>
                      <CostInput id={`cost-${item.key}`} value={value} onChange={(v) => setCostOverride(item.key, v === item.amount ? null : v)} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>

          <Panel>
            <PanelHead title="Fixed plan costs" eyebrow="Sample estimates used by the engine" />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-xs">
                <thead>
                  <tr className="border-b border-ink/10 font-mono text-[9px] uppercase tracking-[0.14em] text-ink/45">
                    <th className="px-5 py-3 font-medium">Strategy</th>
                    <th className="px-4 py-3 font-medium">Base cost</th>
                    <th className="px-4 py-3 font-medium">Cost split</th>
                  </tr>
                </thead>
                <tbody>
                  {STRATEGIES.map((s) => (
                    <tr key={s.id} className="border-b border-ink/[0.06] last:border-0">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-ink">{s.short}</p>
                        <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink/40">{s.id}</p>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-ink/75">{inr(s.baseCost)}<span className="block text-[10px] text-ink/45">+ alternative</span></td>
                      <td className="px-4 py-3.5 text-[11px] leading-relaxed text-ink/60">
                        {(Object.keys(s.split) as CostCategory[])
                          .filter((k) => s.split[k] > 0)
                          .map((k) => `${COST_CATEGORY_LABELS[k]} ${inr(s.split[k])}`)
                          .join(' · ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          <DashNote />
        </div>

        <aside className="min-w-0 space-y-5 xl:sticky xl:top-20 xl:self-start">
          <Panel dark>
            <PanelHead dark title="Effect on the ranking" eyebrow="Live recalculation" />
            <div className="p-5">
              <p className="flex items-center gap-2 text-xs text-ivory/60">
                <Wallet size={14} className="text-champagne" /> Sum of alternative quotes: <span className="font-medium text-champagne">{inr(quoteTotal)}</span>
              </p>
              <ul className="mt-4 space-y-2.5 text-xs">
                {evals.map((e) => (
                  <li key={e.strategy.id} className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-2.5">
                    <span className="text-ivory/70">{e.strategy.short}</span>
                    <span className="text-right">
                      <span className="block font-semibold text-champagne">{inr(e.cost)}</span>
                      <span className={`text-[10px] ${e.status === 'infeasible' ? 'text-[#F09A8A]' : e.rank === 1 ? 'text-sage' : 'text-ivory/45'}`}>
                        {e.status === 'infeasible' ? 'Infeasible' : `Rank #${e.rank} · fit ${e.score}`}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[11px] leading-relaxed text-ivory/45">
                A quote above the budget can make a plan infeasible. A quote above 88% of the budget is marked tight margin.
              </p>
              <Link to="/app/substitution" className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-[13px] font-medium text-ivory/85 transition hover:border-champagne/50 hover:text-champagne">
                Choose a substitution
              </Link>
            </div>
          </Panel>

          <Panel>
            <PanelHead title="How edits are stored" eyebrow="This browser only" />
            <p className="p-5 text-xs leading-relaxed text-ink/60">
              Quote edits are saved in this browser with the rest of the demo state. They do not leave your device. Use the reset button to return to the sample estimates.
            </p>
          </Panel>
        </aside>
      </div>
    </div>
  );
}
