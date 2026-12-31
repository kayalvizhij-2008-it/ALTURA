import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleAlert,
  Clock,
  Gauge,
  Layers,
  ShieldAlert,
  Sparkles,
  ThumbsUp,
  Wallet,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppStore } from '../../store/AppStore';
import { COST_CATEGORY_LABELS, inr, type CostCategory, type StrategyId } from '../../lib/data';
import { recommendationReason, type StrategyEval } from '../../lib/engine';
import { ChartTip, DashNote, PageHeader, Panel, PanelHead, StatusPill, dashBtn, statusStyles } from './ui';
import { SimBadge } from '../ui/Primitives';

export default function Strategies() {
  const { evals, top, budget, selectedStrategy, setSelectedStrategy, toast, subs, setSub, events } = useAppStore();
  const [openId, setOpenId] = useState<StrategyId | null>(null);

  const sorted = useMemo(
    () =>
      [...evals].sort((a, b) => {
        if (a.rank && b.rank) return a.rank - b.rank;
        if (a.rank) return -1;
        if (b.rank) return 1;
        return a.cost - b.cost;
      }),
    [evals],
  );

  const openEval: StrategyEval | undefined = useMemo(() => (openId ? evals.find((e) => e.strategy.id === openId) : undefined), [openId, evals]);

  useEffect(() => {
    if (!openId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openId]);

  const chartData = evals.map((e) => ({
    name: e.strategy.short,
    cost: e.cost,
    status: e.status,
  }));

  const useStrategy = (e: StrategyEval) => {
    setSelectedStrategy(e.strategy.id);
    toast(`${e.strategy.short} selected`, `${inr(e.cost)} · ${e.days} ${e.days === 1 ? 'day' : 'days'} · ${e.coverage}% coverage. Selection is saved in this session.`, 'sage');
  };

  return (
    <div>
      <PageHeader
        eyebrow="Module 03 · Recovery Strategies"
        title="Four paths forward. The rules rank them."
        desc="Every strategy is costed from the same evidence. The engine checks funds, resources and time, then ranks the paths that pass. A strategy that breaks a rule is shown, but never ranked."
        right={
          <>
            <SimBadge dark />
            {selectedStrategy && (
              <Link to="/app/budget" className={dashBtn.primary}>
                Selected: {evals.find((e) => e.strategy.id === selectedStrategy)?.strategy.short ?? selectedStrategy} <ArrowRight size={14} />
              </Link>
            )}
          </>
        }
      />

      {/* recommended banner */}
      <Panel dark className="mb-5 overflow-hidden">
        <div className="relative flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-champagne/10 blur-3xl" />
          <div className="relative min-w-0">
            <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-champagne/80">
              <Sparkles size={12} /> Engine recommendation
            </p>
            {top ? (
              <>
                <h2 className="mt-2 text-2xl font-medium leading-tight tracking-tight text-ivory sm:text-3xl">
                  #{top.rank} · {top.strategy.name}
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ivory/65">{recommendationReason(top)}</p>
                <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-ivory/50">{top.reasons[top.reasons.length - 1]}</p>
              </>
            ) : (
              <>
                <h2 className="mt-2 text-2xl font-medium leading-tight tracking-tight text-ivory">No strategy meets every rule right now.</h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ivory/65">
                  Raise the recovery budget, remove a stress constraint, or pick a different substitution to reopen a feasible plan.
                </p>
              </>
            )}
          </div>
          {top && (
            <div className="relative grid shrink-0 grid-cols-3 gap-2 sm:w-[300px]">
              {[
                { l: 'Cost', v: inr(top.cost) },
                { l: 'Time', v: `${top.days} d` },
                { l: 'Fit score', v: `${top.score}` },
              ].map((m) => (
                <div key={m.l} className="rounded-xl border border-white/10 bg-white/[0.05] p-3">
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ivory/45">{m.l}</p>
                  <p className="mt-1 text-base font-semibold text-champagne">{m.v}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </Panel>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-4">
          {sorted.map((e) => {
            const isTop = e.rank === 1;
            const isSelected = selectedStrategy === e.strategy.id;
            const s = statusStyles[e.status];
            return (
              <motion.article
                key={e.strategy.id}
                layout
                className={`relative overflow-hidden rounded-2xl border p-5 transition sm:p-6 ${
                  isTop
                    ? 'border-champagne/70 bg-[#FAF8F2]/95 shadow-[0_18px_50px_-26px_rgba(184,121,84,0.6)]'
                    : e.status === 'infeasible'
                      ? 'border-ink/10 bg-white/35'
                      : 'border-ink/10 bg-[#FAF8F2]/85'
                }`}
              >
                <span className="absolute inset-y-0 left-0 w-1" style={{ background: e.status === 'infeasible' ? '#D76A58' : e.strategy.color }} />
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3.5">
                    <span
                      className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border font-mono text-sm font-semibold ${
                        isTop ? 'border-champagne bg-champagne text-obsidian' : e.rank ? 'border-ink/20 bg-white/60 text-ink/75' : 'border-coral/40 bg-coral/10 text-coral'
                      }`}
                    >
                      {e.rank ? `#${e.rank}` : '—'}
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-copper">
                        {e.strategy.kind} · {e.strategy.id}
                      </p>
                      <h3 className="mt-1 text-lg font-semibold leading-tight tracking-tight text-ink sm:text-xl">{e.strategy.name}</h3>
                      <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-ink/60">{e.strategy.summary}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <StatusPill status={e.status} />
                    {isTop && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-forest px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-champagne">
                        <ThumbsUp size={11} /> Recommended
                      </span>
                    )}
                    {isSelected && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-champagne bg-champagne/20 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[#6E5623]">
                        <Check size={11} /> Selected
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { icon: <Wallet size={13} />, l: 'Est. cost', v: inr(e.cost) },
                    { icon: <Clock size={13} />, l: 'Time to start', v: `${e.days} ${e.days === 1 ? 'day' : 'days'}` },
                    { icon: <Layers size={13} />, l: 'Coverage', v: `${e.coverage}%` },
                    { icon: <Gauge size={13} />, l: 'Fit score', v: `${e.score} / 100` },
                  ].map((m) => (
                    <div key={m.l} className="rounded-xl border border-ink/10 bg-white/55 px-3.5 py-3">
                      <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-ink/45">
                        <span className="text-copper">{m.icon}</span>
                        {m.l}
                      </p>
                      <p className="mt-1 text-[15px] font-semibold text-ink">{m.v}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-ink/10">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${e.status === 'infeasible' ? 0 : e.score}%`, background: s.hex }}
                  />
                </div>

                <ul className="mt-4 space-y-1.5">
                  {e.reasons.slice(0, 2).map((r, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-ink/65">
                      {e.status === 'infeasible' ? (
                        <CircleAlert size={13} className="mt-0.5 shrink-0 text-coral" />
                      ) : (
                        <Check size={13} className="mt-0.5 shrink-0 text-[#5F8A54]" />
                      )}
                      {r}
                    </li>
                  ))}
                </ul>

                {e.alt && (
                  <p className="mt-3 inline-flex flex-wrap items-center gap-1.5 rounded-lg border border-champagne/40 bg-champagne/10 px-3 py-1.5 text-[11px] text-ink/70">
                    <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-copper">Substitution</span>
                    {e.alt.original} → {e.alt.shortName} ({inr(e.alt.cost)})
                  </p>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  <button type="button" onClick={() => setOpenId(e.strategy.id)} className={dashBtn.primary}>
                    View details <ArrowUpRight size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => useStrategy(e)}
                    disabled={e.status === 'infeasible'}
                    className={dashBtn.ghost}
                    title={e.status === 'infeasible' ? 'Infeasible strategies cannot be selected' : 'Save this strategy as the chosen plan'}
                  >
                    <Check size={14} /> {isSelected ? 'Selected plan' : 'Choose this strategy'}
                  </button>
                  {e.strategy.substitutionGroup && (
                    <Link to="/app/substitution" className="text-xs font-medium text-copper transition hover:text-forest">
                      Change substitution
                    </Link>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>

        <aside className="min-w-0 space-y-5 xl:sticky xl:top-20 xl:self-start">
          <Panel>
            <PanelHead title="Estimated cost vs budget" eyebrow={`Budget ${inr(budget)}`} />
            <div className="p-4" role="img" aria-label="Bar chart of estimated cost for each strategy against the budget">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={chartData} margin={{ top: 16, right: 8, bottom: 0, left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(27,29,25,0.08)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: '#3C3F38', fontSize: 10 }} axisLine={false} tickLine={false} interval={0} />
                  <YAxis tickFormatter={(v) => `₹${Math.round(Number(v) / 1000)}k`} tick={{ fill: '#6C6F66', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ChartTip prefix="₹" />} cursor={{ fill: 'rgba(27,29,25,0.04)' }} />
                  <ReferenceLine y={budget} stroke="#D76A58" strokeDasharray="5 5" label={{ value: 'Budget', position: 'insideTopRight', fill: '#A2382E', fontSize: 10 }} />
                  <Bar dataKey="cost" name="Estimated cost" radius={[6, 6, 0, 0]} barSize={36}>
                    {chartData.map((d) => (
                      <Cell key={d.name} fill={statusStyles[d.status].hex} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="mt-3 space-y-2 border-t border-ink/10 pt-3 text-[11px] leading-relaxed text-ink/60">
                <p><span className="font-medium text-ink">Fit score</span> = 45% coverage + 25% speed + 20% budget headroom + 10% lower risk.</p>
                <p>Cost above 88% of the budget is marked <span className="font-medium text-[#8A5A12]">tight margin</span>. Cost above the budget is infeasible.</p>
              </div>
            </div>
          </Panel>

          <Panel dark>
            <PanelHead dark title="Active inputs" eyebrow="What the ranking saw" />
            <ul className="space-y-2.5 p-5 text-xs">
              {[
                { l: 'Recovery budget', v: inr(budget) },
                { l: 'S2 equipment choice', v: subs.S2 === 'rent_oven' ? 'Rent oven' : 'Borrow oven' },
                { l: 'S3 kitchen choice', v: subs.S3 === 'shared_kitchen' ? 'Shared kitchen' : 'Outsource prep' },
                { l: 'Partner restaurant', v: events.partnerDown ? 'Unavailable' : 'Available' },
                { l: 'Standby supplier', v: events.supplierDown ? 'Unavailable' : 'Available' },
                { l: 'Transport', v: events.transportDown ? 'Disrupted' : 'Available' },
              ].map((r) => (
                <li key={r.l} className="flex items-center justify-between gap-3 border-b border-white/[0.07] pb-2 last:border-0 last:pb-0">
                  <span className="text-ivory/50">{r.l}</span>
                  <span className={`font-medium ${/Unavailable|Disrupted/.test(r.v) ? 'text-[#F09A8A]' : 'text-ivory/85'}`}>{r.v}</span>
                </li>
              ))}
            </ul>
            <div className="px-5 pb-5">
              <Link to="/app/stress" className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-[13px] font-medium text-ivory/85 transition hover:border-champagne/50 hover:text-champagne">
                <ShieldAlert size={14} /> Change an input and re-rank
              </Link>
            </div>
          </Panel>
        </aside>
      </div>

      <DashNote />

      {/* details drawer */}
      <AnimatePresence>
        {openEval && (
          <>
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[70] cursor-default bg-obsidian/45 backdrop-blur-sm"
              onClick={() => setOpenId(null)}
              aria-label="Close strategy details"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-y-0 right-0 z-[80] flex w-full max-w-[520px] flex-col bg-[#FAF8F2] shadow-2xl"
              role="dialog"
              aria-modal="true"
              aria-label={openEval.strategy.name}
            >
              <div className="flex items-start justify-between gap-3 border-b border-ink/10 px-5 py-4 sm:px-6">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-copper">
                    {openEval.strategy.kind} · {openEval.strategy.id} {openEval.rank ? `· Rank #${openEval.rank}` : '· Not ranked'}
                  </p>
                  <h2 className="mt-1.5 text-xl font-semibold leading-tight tracking-tight text-ink sm:text-2xl">{openEval.strategy.name}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenId(null)}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ink/15 bg-white/60 text-ink transition hover:bg-white"
                  aria-label="Close details"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill status={openEval.status} />
                  <span className="rounded-full border border-ink/10 bg-white/60 px-2.5 py-1 text-[11px] text-ink/65">Fit score {openEval.score} / 100</span>
                  <span className="rounded-full border border-ink/10 bg-white/60 px-2.5 py-1 text-[11px] text-ink/65">{openEval.days} {openEval.days === 1 ? 'day' : 'days'}</span>
                  <span className="rounded-full border border-ink/10 bg-white/60 px-2.5 py-1 text-[11px] text-ink/65">{openEval.coverage}% coverage</span>
                </div>

                <p className="text-sm leading-relaxed text-ink/70">{openEval.strategy.summary}</p>

                <div>
                  <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-copper">Why the rules reached this result</p>
                  <ul className="space-y-1.5 rounded-xl border border-ink/10 bg-white/55 p-3.5">
                    {openEval.reasons.map((r, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-ink/70">
                        {openEval.status === 'infeasible' ? (
                          <CircleAlert size={13} className="mt-0.5 shrink-0 text-coral" />
                        ) : (
                          <Check size={13} className="mt-0.5 shrink-0 text-[#5F8A54]" />
                        )}
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-copper">Estimated cost breakdown · {inr(openEval.cost)}</p>
                  <ul className="space-y-2">
                    {(Object.keys(openEval.split) as CostCategory[]).filter((k) => openEval.split[k] > 0).map((k) => (
                      <li key={k}>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-ink/65">{COST_CATEGORY_LABELS[k]}</span>
                          <span className="font-medium text-ink">{inr(openEval.split[k])}</span>
                        </div>
                        <div className="mt-1 h-1 overflow-hidden rounded-full bg-ink/10">
                          <div className="h-full rounded-full bg-copper" style={{ width: `${(openEval.split[k] / openEval.totalSplit) * 100}%` }} />
                        </div>
                      </li>
                    ))}
                  </ul>
                  {openEval.shortfall > 0 && (
                    <p className="mt-3 rounded-lg border border-coral/40 bg-coral/10 px-3 py-2 text-xs text-[#A2382E]">
                      Shortfall against the current budget: <span className="font-semibold">{inr(openEval.shortfall)}</span>.
                    </p>
                  )}
                </div>

                {openEval.alt && (
                  <div>
                    <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-copper">Substitution in use</p>
                    <div className="rounded-xl border border-champagne/40 bg-champagne/10 p-3.5">
                      <p className="text-sm font-semibold text-ink">{openEval.alt.name}</p>
                      <p className="mt-1 text-xs leading-relaxed text-ink/65">{openEval.alt.description}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {(Object.keys(subs) as ('S2' | 'S3')[])
                          .filter((g) => g === openEval.strategy.id)
                          .flatMap((g) =>
                            openEval.alt!.group === (g === 'S2' ? 'equipment' : 'kitchen')
                              ? [
                                  <button
                                    key="swap"
                                    type="button"
                                    onClick={() => {
                                      const other = openEval.alt!.group === 'equipment' ? (subs.S2 === 'rent_oven' ? 'borrow_oven' : 'rent_oven') : subs.S3 === 'shared_kitchen' ? 'outsource_prep' : 'shared_kitchen';
                                      setSub(g, other);
                                      toast('Substitution changed', 'Costs and ranking are recalculated at once.', 'gold');
                                    }}
                                    className={dashBtn.ghost}
                                  >
                                    Swap substitution
                                  </button>,
                                ]
                              : [],
                          )}
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    { title: 'Advantages', items: openEval.strategy.advantages, icon: <Check size={13} />, tone: 'text-[#3F5A34]' },
                    { title: 'Risks', items: openEval.strategy.risks, icon: <ShieldAlert size={13} />, tone: 'text-[#A2382E]' },
                  ].map((b) => (
                    <div key={b.title} className="rounded-xl border border-ink/10 bg-white/55 p-3.5">
                      <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-copper">{b.title}</p>
                      <ul className="space-y-1.5">
                        {b.items.map((it) => (
                          <li key={it} className="flex items-start gap-2 text-xs leading-relaxed text-ink/70">
                            <span className={`mt-0.5 shrink-0 ${b.tone}`}>{b.icon}</span>
                            {it}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-ink/10 bg-white/55 p-3.5">
                    <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-copper">Needs</p>
                    <div className="flex flex-wrap gap-1.5">
                      {openEval.strategy.needs.map((n) => (
                        <span key={n} className="rounded-full border border-ink/10 bg-white/70 px-2.5 py-1 text-[11px] text-ink/65">{n}</span>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-xl border border-ink/10 bg-white/55 p-3.5">
                    <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-copper">Constraints</p>
                    <ul className="space-y-1.5">
                      {openEval.strategy.constraints.map((c) => (
                        <li key={c} className="text-xs leading-relaxed text-ink/65">· {c}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 border-t border-ink/10 px-5 py-4 sm:px-6">
                <button
                  type="button"
                  onClick={() => useStrategy(openEval)}
                  disabled={openEval.status === 'infeasible'}
                  className={dashBtn.gold}
                >
                  <Check size={15} /> {selectedStrategy === openEval.strategy.id ? 'Selected plan' : 'Choose this strategy'}
                </button>
                {openEval.strategy.substitutionGroup && (
                  <Link to="/app/substitution" className={dashBtn.ghost} onClick={() => setOpenId(null)}>
                    Substitutions
                  </Link>
                )}
                <Link to="/app/stress" className={`${dashBtn.ghost} sm:ml-auto`} onClick={() => setOpenId(null)}>
                  Stress test <ArrowUpRight size={14} />
                </Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
