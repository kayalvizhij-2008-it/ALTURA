import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, Check, CircleAlert, RotateCcw, Scissors, Undo2, Wallet } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { BASELINE_BUDGET, COST_CATEGORY_LABELS, inr, type CostCategory } from '../../lib/data';
import { budgetPlan } from '../../lib/engine';
import { ChartTip, DashNote, Metric, PageHeader, Panel, PanelHead, StatusPill, dashBtn, statusStyles } from './ui';
import { SimBadge } from '../ui/Primitives';

const PRESETS = [
  { label: '₹1.26L · cut', value: 126_000 },
  { label: '₹1.80L · baseline', value: BASELINE_BUDGET },
  { label: '₹2.40L · repairs', value: 240_000 },
  { label: '₹3.00L', value: 300_000 },
];

export default function Budget() {
  const { budget, setBudget, resetBudget, evals, top, austerity, setAusterity, costOverrides, toast } = useAppStore();

  const plan = useMemo(() => budgetPlan(budget, top?.cost ?? 0, austerity, costOverrides), [budget, top, austerity, costOverrides]);
  const reserve = Math.max(0, plan.remaining);

  const donut = [
    { name: 'Essential recovery', value: plan.essential, color: '#354B39' },
    { name: 'Non-essential', value: plan.nonEssential, color: '#C8AE78' },
    { name: 'Unallocated reserve', value: reserve, color: '#D9D3C5' },
  ].filter((d) => d.value > 0);

  const spendPct = budget > 0 ? Math.round((plan.total / budget) * 100) : 0;

  const splitRows = top
    ? (Object.keys(top.split) as CostCategory[]).filter((k) => top.split[k] > 0).map((k) => ({ key: k, label: COST_CATEGORY_LABELS[k], value: top.split[k] }))
    : [];

  const costChart = evals.map((e) => ({ name: e.strategy.short, cost: e.cost, status: e.status }));

  const trim = () => {
    setAusterity(true);
    toast('Non-essential spend trimmed', 'Relaunch, branding, overtime and loyalty costs cut by 60%. The budget total updates now.', 'gold');
  };

  return (
    <div>
      <PageHeader
        eyebrow="Module 04 · Survival Budget"
        title="Every rupee gets a job."
        desc="Move the slider to test what the business can afford. The plan is rebuilt live: essential recovery first, non-essential spend second, and a reserve for what comes next."
        right={
          <>
            <SimBadge dark />
            <button type="button" onClick={resetBudget} className={dashBtn.ghost}>
              <RotateCcw size={14} /> Reset budget
            </button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Available recovery budget" value={inr(budget)} tone="gold" icon={<Wallet size={16} />} sub="Owner-set limit for the whole recovery" />
        <Metric label="Top plan: essential spend" value={top ? inr(top.cost) : '—'} icon={<Check size={16} />} sub={top ? top.strategy.short : 'No feasible plan yet'} />
        <Metric
          label="Non-essential spend"
          value={inr(plan.nonEssential)}
          tone={austerity ? 'good' : 'default'}
          icon={<Scissors size={16} />}
          sub={austerity ? 'Austerity mode · 60% cut applied' : 'Relaunch, branding, overtime, loyalty'}
        />
        <Metric
          label={plan.remaining < 0 ? 'Budget shortfall' : 'Unallocated reserve'}
          value={inr(Math.abs(plan.remaining))}
          tone={plan.remaining < 0 ? 'bad' : 'good'}
          icon={plan.remaining < 0 ? <AlertTriangle size={16} /> : <Check size={16} />}
          sub={plan.remaining < 0 ? 'Total plan is above the budget' : `${100 - spendPct}% of funds still free`}
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-5">
          {/* slider */}
          <Panel>
            <PanelHead
              title="Recovery budget slider"
              eyebrow="Drag to test affordability · live recalculation"
              action={<span className="font-mono text-sm font-semibold text-copper">{inr(budget)}</span>}
            />
            <div className="p-5">
              <label htmlFor="budget-range" className="sr-only">
                Recovery budget
              </label>
              <input
                id="budget-range"
                type="range"
                min={50_000}
                max={400_000}
                step={5_000}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-gradient-to-r from-[#E5A044] via-champagne to-[#354B39] accent-[#B87954]"
              />
              <div className="mt-2 flex justify-between font-mono text-[10px] text-ink/45">
                <span>₹50,000</span>
                <span>₹1,80,000 baseline</span>
                <span>₹4,00,000</span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => setBudget(p.value)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                      budget === p.value ? 'border-copper bg-copper text-white' : 'border-ink/15 bg-white/55 text-ink/70 hover:border-ink/30 hover:bg-white'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {[
                  { l: 'Essential recovery', v: plan.essential, c: '#354B39' },
                  { l: 'Non-essential', v: plan.nonEssential, c: '#C8AE78' },
                  { l: 'Reserve', v: Math.max(0, plan.remaining), c: '#B9B3A2' },
                ].map((r) => (
                  <div key={r.l} className="rounded-xl border border-ink/10 bg-white/55 px-3.5 py-3">
                    <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-ink/45">
                      <span className="h-2 w-2 rounded-full" style={{ background: r.c }} /> {r.l}
                    </p>
                    <p className="mt-1 text-base font-semibold text-ink">{inr(r.v)}</p>
                  </div>
                ))}
              </div>

              {plan.overBudget ? (
                <div className="mt-4 flex flex-col gap-3 rounded-xl border border-coral/45 bg-coral/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-2.5">
                    <CircleAlert size={16} className="mt-0.5 shrink-0 text-[#A2382E]" />
                    <div>
                      <p className="text-sm font-semibold text-[#A2382E]">This plan is {inr(Math.abs(plan.remaining))} over budget.</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-ink/65">
                        {austerity
                          ? 'Non-essential spend is already trimmed. Raise the budget or pick a cheaper strategy.'
                          : 'Trim non-essential spend by 60% to close part of the gap, or raise the budget slider.'}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    {!austerity && (
                      <button type="button" onClick={trim} className={dashBtn.danger}>
                        <Scissors size={14} /> Trim non-essential (−60%)
                      </button>
                    )}
                    {austerity && (
                      <button type="button" onClick={() => setAusterity(false)} className={dashBtn.ghost}>
                        <Undo2 size={14} /> Undo trim
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="mt-4 flex flex-col gap-3 rounded-xl border border-[#6F8F5E]/40 bg-[#9BC58A]/15 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-2.5">
                    <Check size={16} className="mt-0.5 shrink-0 text-[#3F5A34]" />
                    <div>
                      <p className="text-sm font-semibold text-[#38512E]">This plan fits the budget with {inr(reserve)} left.</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-ink/65">
                        {austerity
                          ? 'Austerity mode is on: non-essential spend is 60% lower.'
                          : 'The reserve can absorb a small surprise, such as a higher rental deposit.'}
                      </p>
                    </div>
                  </div>
                  {austerity ? (
                    <button type="button" onClick={() => setAusterity(false)} className={dashBtn.ghost}>
                      <Undo2 size={14} /> Undo trim
                    </button>
                  ) : (
                    <span className="shrink-0 rounded-full border border-[#6F8F5E]/40 bg-white/50 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#38512E]">Balanced</span>
                  )}
                </div>
              )}
            </div>
          </Panel>

          {/* expense breakdown */}
          <div className="grid gap-5 lg:grid-cols-2">
            <Panel>
              <PanelHead title="Budget allocation" eyebrow={austerity ? 'Austerity mode · non-essential cut 60%' : 'Current plan'} />
              <div className="p-4">
                <div className="relative h-[200px]" role="img" aria-label={`Budget allocation chart: ${donut.map((d) => `${d.name} ${inr(d.value)}`).join(', ')}`}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={donut} dataKey="value" nameKey="name" innerRadius={60} outerRadius={84} paddingAngle={2} stroke="none">
                        {donut.map((d) => (
                          <Cell key={d.name} fill={d.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<ChartTip prefix="₹" />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`text-2xl font-semibold tracking-tight ${spendPct > 100 ? 'text-[#A2382E]' : 'text-ink'}`}>{spendPct}%</span>
                    <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink/45">of budget allocated</span>
                  </div>
                </div>
                <ul className="mt-3 space-y-1.5">
                  {donut.map((d) => (
                    <li key={d.name} className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 text-ink/65">
                        <span className="h-2 w-2 rounded-full" style={{ background: d.color }} />
                        {d.name}
                      </span>
                      <span className="font-medium text-ink">{inr(d.value)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Panel>

            <Panel>
              <PanelHead title="Non-essential spend" eyebrow={austerity ? 'Trimmed by 60%' : 'Can be trimmed if funds run short'} />
              <ul className="divide-y divide-ink/[0.07] p-2">
                {plan.nonEssentialItems.map((it) => (
                  <li key={it.key} className="flex items-start justify-between gap-3 px-3 py-3">
                    <div>
                      <p className="text-[13px] font-medium text-ink">{it.label}</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-ink/55">{it.note}</p>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-semibold text-ink">{inr(it.amount)}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>

          {/* strategy comparison */}
          <Panel>
            <PanelHead title="Estimated cost of every strategy" eyebrow={`Against the budget of ${inr(budget)}`} action={<Link to="/app/strategies" className="text-xs font-medium text-copper hover:text-forest">Open strategies</Link>} />
            <div className="p-4" role="img" aria-label="Bar chart of estimated cost for each recovery strategy against the budget">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={costChart} margin={{ top: 16, right: 8, bottom: 0, left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(27,29,25,0.08)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: '#3C3F38', fontSize: 10 }} axisLine={false} tickLine={false} interval={0} />
                  <YAxis tickFormatter={(v) => `₹${Math.round(Number(v) / 1000)}k`} tick={{ fill: '#6C6F66', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ChartTip prefix="₹" />} cursor={{ fill: 'rgba(27,29,25,0.04)' }} />
                  <ReferenceLine y={budget} stroke="#D76A58" strokeDasharray="5 5" label={{ value: 'Budget', position: 'insideTopRight', fill: '#A2382E', fontSize: 10 }} />
                  <Bar dataKey="cost" name="Estimated cost" radius={[6, 6, 0, 0]} barSize={40}>
                    {costChart.map((d) => (
                      <Cell key={d.name} fill={statusStyles[d.status].hex} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          {/* table */}
          <Panel>
            <PanelHead title="Affordability check" eyebrow="Rule result for each strategy at this budget" />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-xs">
                <thead>
                  <tr className="border-b border-ink/10 font-mono text-[9px] uppercase tracking-[0.14em] text-ink/45">
                    <th className="px-5 py-3 font-medium">Strategy</th>
                    <th className="px-3 py-3 font-medium">Cost</th>
                    <th className="px-3 py-3 font-medium">Budget use</th>
                    <th className="px-3 py-3 font-medium">Status</th>
                    <th className="px-3 py-3 font-medium">Why</th>
                  </tr>
                </thead>
                <tbody>
                  {evals.map((e) => (
                    <tr key={e.strategy.id} className="border-b border-ink/[0.06] last:border-0">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-ink">{e.strategy.short}</p>
                        <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink/40">{e.strategy.id}</p>
                      </td>
                      <td className="px-3 py-3.5 font-mono font-medium text-ink">{inr(e.cost)}</td>
                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-ink/10">
                            <div className="h-full rounded-full" style={{ width: `${Math.min(100, budget > 0 ? (e.cost / budget) * 100 : 0)}%`, background: statusStyles[e.status].hex }} />
                          </div>
                          <span className="text-ink/60">{budget > 0 ? Math.round((e.cost / budget) * 100) : 0}%</span>
                        </div>
                      </td>
                      <td className="px-3 py-3.5"><StatusPill status={e.status} size="xs" /></td>
                      <td className="max-w-[260px] px-3 py-3.5 leading-relaxed text-ink/60">{e.reasons[0]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>

        <aside className="min-w-0 space-y-5 xl:sticky xl:top-20 xl:self-start">
          <Panel dark>
            <PanelHead dark title="Top plan spend" eyebrow={top ? top.strategy.short : 'No plan'} />
            <div className="p-5">
              {top ? (
                <>
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-ivory/45">Estimated essential cost</p>
                      <p className="mt-1 text-3xl font-semibold tracking-tight text-champagne">{inr(top.cost)}</p>
                    </div>
                    <StatusPill status={top.status} dark size="xs" />
                  </div>
                  <ul className="mt-5 space-y-3">
                    {splitRows.map((r) => (
                      <li key={r.key}>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-ivory/60">{r.label}</span>
                          <span className="font-medium text-ivory">{inr(r.value)}</span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                          <div className="h-full rounded-full bg-champagne" style={{ width: `${(r.value / top.totalSplit) * 100}%` }} />
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                    <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-champagne/80">After this plan</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-ivory/70">
                      {plan.remaining >= 0
                        ? `${inr(plan.remaining)} stays free after non-essential spend.`
                        : `The full plan needs ${inr(Math.abs(plan.remaining))} more than the budget.`}
                    </p>
                  </div>
                  <Link to="/app/strategies" className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-champagne px-4 py-2.5 text-[13px] font-semibold text-obsidian transition hover:bg-[#D8C08C]">
                    Review strategies
                  </Link>
                </>
              ) : (
                <p className="text-sm leading-relaxed text-ivory/65">
                  No feasible strategy at {inr(budget)}. Move the slider up or remove a stress constraint to see a spend plan.
                </p>
              )}
            </div>
          </Panel>

          <Panel>
            <PanelHead title="Budget rules" eyebrow="How the engine decides" />
            <ul className="space-y-2.5 p-5 text-xs leading-relaxed text-ink/65">
              <li className="flex gap-2.5"><CircleAlert size={14} className="mt-0.5 shrink-0 text-copper" /> A strategy is <span className="font-medium text-ink">infeasible</span> when its cost is above the budget or a needed resource is missing.</li>
              <li className="flex gap-2.5"><CircleAlert size={14} className="mt-0.5 shrink-0 text-copper" /> Cost above 88% of the budget is marked <span className="font-medium text-ink">tight margin</span>. Very little reserve is left.</li>
              <li className="flex gap-2.5"><CircleAlert size={14} className="mt-0.5 shrink-0 text-copper" /> Non-essential items are planned on top of the chosen strategy. Trimming cuts them by 60%.</li>
            </ul>
          </Panel>
        </aside>
      </div>

      <DashNote />
    </div>
  );
}
