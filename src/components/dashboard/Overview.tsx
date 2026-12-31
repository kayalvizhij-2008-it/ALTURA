import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  CircleAlert,
  CircleDollarSign,
  ClipboardCheck,
  Gauge,
  Layers,
  Network,
  Radio,
  ScanLine,
  ShieldAlert,
  Store,
  Wallet,
  Waypoints,
  Zap,
} from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import {
  BASELINE_BUDGET,
  GRAPH_NODES,
  inr,
} from '../../lib/data';
import {
  baseResourceSet,
  budgetPlan,
  computeGraph,
  recommendationReason,
  STATUS_LABEL,
  totalAvailableOps,
  type Status,
} from '../../lib/engine';
import { ChartTip, DashNote, Metric, PageHeader, Panel, PanelHead, StatusPill, statusStyles } from './ui';
import { SimBadge } from '../ui/Primitives';

const TIMELINE = [
  { title: 'Incident detected', time: 'Day 1 · 06:40', text: 'Flood report added with photos and an electrician’s note.' },
  { title: 'Resource assessment', time: 'Day 1 · 08:12', text: 'Oven, range and fridge marked damaged. ₹32,000 stock lost.' },
  { title: 'Dependency mapping', time: 'Day 1 · 08:15', text: '18 nodes linked across kitchen, suppliers, stock and transport.' },
  { title: 'Feasibility evaluation', time: 'Day 1 · 08:16', text: 'Rules checked budget, access, time and availability for 4 strategies.' },
  { title: 'Recommendations issued', time: 'Live', text: 'Ranking refreshes whenever a constraint or fund level changes.' },
];

export default function Overview() {
  const { scan, budget, events, evals, top, activeEvents, activeEvents: active, subs, austerity, costOverrides } = useAppStore();

  const graph = useMemo(() => computeGraph(events, []), [events]);
  const ops = totalAvailableOps(graph);
  const downNodes = GRAPH_NODES.filter((n) => graph[n.id].state === 'down').length;
  const availResources = baseResourceSet(events).size;
  const feasible = evals.filter((e) => e.status !== 'infeasible');
  const plan = budgetPlan(budget, top?.cost ?? 0, austerity, costOverrides);

  const sorted = [...evals].sort((a, b) => {
    if (a.rank && b.rank) return a.rank - b.rank;
    if (a.rank) return -1;
    if (b.rank) return 1;
    return a.cost - b.cost;
  });

  const donut = [
    { name: 'Essential recovery', value: plan.essential, color: '#354B39' },
    { name: 'Non-essential', value: plan.nonEssential, color: '#C8AE78' },
    { name: 'Unallocated reserve', value: Math.max(0, plan.remaining), color: '#D9D3C5' },
  ].filter((d) => d.value > 0);
  const allocatedPct = budget > 0 ? Math.round(((plan.essential + plan.nonEssential) / budget) * 100) : 0;

  const resourceAvail = [
    { name: 'Equipment access', value: events.equipmentFail && subs.S2 === 'rent_oven' ? 15 : subs.S2 === 'borrow_oven' && events.partnerDown ? 15 : 55 },
    { name: 'Stock on hand', value: 25 },
    { name: 'Standby supplier', value: events.supplierDown ? 0 : 85 },
    { name: 'Transport', value: events.transportDown ? 10 : 80 },
    { name: 'Partner kitchen', value: events.partnerDown ? 0 : 90 },
    { name: 'Temp premises', value: events.tempLocationDown ? 0 : 85 },
  ];
  const availColor = (v: number) => (v >= 60 ? '#6F8F5E' : v >= 30 ? '#E5A044' : '#D76A58');

  const feasChart = evals.map((e) => ({
    name: e.strategy.short,
    coverage: e.status === 'infeasible' ? 0 : e.coverage,
    cost: e.cost,
    status: e.status,
  }));

  const chainIds = ['cooking', 'inventory', 'supplierB', 'transport', 'partner'];
  const chain = chainIds.map((id) => ({ id, node: GRAPH_NODES.find((n) => n.id === id)!, state: graph[id].state }));

  const baseAlertsLeft = [
    ...active.map((k) => ({ title: `Constraint active: ${k.replace(/([A-Z])/g, ' $1').toLowerCase()}`, text: 'Stress tester is applying this constraint to every strategy.', tone: 'bad' as const })),
  ];

  const updates = [
    { t: '08:16', text: `Feasibility check complete · ${feasible.length} of 4 strategies feasible` },
    { t: '08:15', text: 'Dependency map built · 4 critical dependencies flagged' },
    { t: '08:14', text: 'Scanner structured 4 damaged assets and 1 stock loss line' },
    { t: '08:12', text: 'Incident registered · Kayal Kitchen, Chennai' },
    ...(activeEvents.length ? [{ t: 'now', text: `Re-planned after ${activeEvents.length} new constraint${activeEvents.length > 1 ? 's' : ''}` }] : []),
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Command centre · Overview"
        title={`${scan.businessName}: the next right move.`}
        desc="A flood-hit restaurant, a fixed recovery budget and four possible paths. This is the live state of the business, the chain behind it, and the plan the rules recommend right now."
        right={
          <>
            <SimBadge dark />
            <span className="rounded-full border border-ink/12 bg-white/50 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink/60">{scan.city} · Day 3</span>
          </>
        }
      />

      {/* situation overview */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Metric label="Business status" value="Partially closed" tone="bad" icon={<Store size={16} />} sub="Dine-in closed · kitchen offline since the flood" />
        <Metric label="Crisis severity" value="High" tone="warn" icon={<ShieldAlert size={16} />} sub={`${scan.crisisType} · water receded on day 2`} />
        <Metric label="Resources affected" value={`${downNodes} of ${GRAPH_NODES.length}`} tone="bad" icon={<Network size={16} />} sub="Dependency nodes disrupted right now" />
        <Metric label="Available recovery budget" value={inr(budget)} tone="gold" icon={<Wallet size={16} />} sub={top ? `${inr(Math.max(0, budget - top.cost))} left after the top plan` : 'No plan fits yet'} />
        <Metric label="Essential operations running" value={`${ops.up} of ${ops.total}`} tone="warn" icon={<Activity size={16} />} sub="Kitchen and online orders are at risk" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          {/* intelligence metrics */}
          <Panel>
            <PanelHead
              title="Intelligence metrics"
              eyebrow="Computed by rules · updates live"
              action={
                <Link to="/app/stress" className="inline-flex items-center gap-1.5 text-xs font-medium text-copper transition hover:text-forest">
                  <Zap size={13} /> Stress test this
                </Link>
              }
            />
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-b-2xl bg-ink/10 md:grid-cols-3">
              {[
                { icon: <Gauge size={15} />, label: 'Operational readiness', value: top ? `${top.coverage}%` : '0%', sub: top ? `with ${top.strategy.short.toLowerCase()}` : 'no feasible path yet' },
                { icon: <Waypoints size={15} />, label: 'Available resources', value: `${availResources} of 5`, sub: 'partner, supplier, temp premises, transport, utilities' },
                { icon: <Network size={15} />, label: 'Critical dependencies', value: '4', sub: 'cooking equipment · stock · supplier · partner' },
                { icon: <Layers size={15} />, label: 'Feasible strategies', value: `${feasible.length} of 4`, sub: active.length ? `${active.length} constraint${active.length > 1 ? 's' : ''} applied` : 'before any new shock' },
                { icon: <CircleDollarSign size={15} />, label: 'Estimated recovery spend', value: top ? inr(top.cost) : '—', sub: 'top-ranked strategy estimate' },
                { icon: <ClipboardCheck size={15} />, label: 'Top rule-based fit score', value: top ? `${top.score} / 100` : '—', sub: 'coverage 45% · speed 25% · headroom 20% · risk 10%' },
              ].map((m) => (
                <div key={m.label} className="bg-[#FAF8F2] p-4 sm:p-5">
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink/50">{m.label}</p>
                    <span className="text-copper/70">{m.icon}</span>
                  </div>
                  <p className="mt-2.5 text-2xl font-semibold tracking-tight text-ink">{m.value}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-ink/50">{m.sub}</p>
                </div>
              ))}
            </div>
          </Panel>

          {/* strategy overview */}
          <Panel>
            <PanelHead
              title="Recovery strategy overview"
              eyebrow="Ranked by the rule engine"
              action={
                <Link to="/app/strategies" className="inline-flex items-center gap-1.5 text-xs font-medium text-copper transition hover:text-forest">
                  Compare all <ArrowUpRight size={13} />
                </Link>
              }
            />
            <div className="grid gap-3 p-4 sm:grid-cols-2">
              {sorted.map((e) => {
                const s = statusStyles[e.status];
                const isTop = e.rank === 1;
                return (
                  <Link
                    key={e.strategy.id}
                    to="/app/strategies"
                    className={`group relative overflow-hidden rounded-xl border p-4 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink/5 ${
                      isTop ? 'border-champagne/70 bg-champagne/[0.09]' : e.status === 'infeasible' ? 'border-ink/10 bg-white/30' : 'border-ink/10 bg-white/55'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border font-mono text-xs font-semibold ${
                            isTop ? 'border-champagne bg-champagne text-obsidian' : e.rank ? 'border-ink/20 text-ink/70' : 'border-coral/40 text-coral'
                          }`}
                        >
                          {e.rank ? `#${e.rank}` : '—'}
                        </span>
                        <div>
                          <p className="text-sm font-semibold leading-tight text-ink">{e.strategy.short}</p>
                          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/45">{e.strategy.kind}</p>
                        </div>
                      </div>
                      <StatusPill status={e.status} size="xs" />
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink/40">Cost</p>
                        <p className="mt-0.5 font-semibold text-ink">{inr(e.cost)}</p>
                      </div>
                      <div>
                        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink/40">Time</p>
                        <p className="mt-0.5 font-semibold text-ink">{e.days} days</p>
                      </div>
                      <div>
                        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink/40">Coverage</p>
                        <p className="mt-0.5 font-semibold text-ink">{e.coverage}%</p>
                      </div>
                    </div>
                    <div className="mt-3 h-1 overflow-hidden rounded-full bg-ink/10">
                      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${e.status === 'infeasible' ? 0 : e.score}%`, background: s.hex }} />
                    </div>
                    <p className="mt-3 line-clamp-2 text-[11px] leading-relaxed text-ink/55">{e.reasons[0]}</p>
                  </Link>
                );
              })}
            </div>
          </Panel>

          {/* charts */}
          <div className="grid gap-5 lg:grid-cols-2">
            <Panel>
              <PanelHead title="Budget allocation" eyebrow={top ? `Top plan: ${top.strategy.short}` : 'No plan yet'} />
              <div className="p-4">
                <div className="relative h-[200px]" role="img" aria-label={`Budget allocation chart: ${donut.map((d) => `${d.name} ${inr(d.value)}`).join(', ')}`}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={donut} dataKey="value" nameKey="name" innerRadius={62} outerRadius={86} paddingAngle={2} stroke="none">
                        {donut.map((d) => (
                          <Cell key={d.name} fill={d.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<ChartTip prefix="₹" />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-semibold tracking-tight text-ink">{allocatedPct}%</span>
                    <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink/45">of funds allocated</span>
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
              <PanelHead title="Resource availability" eyebrow="Share of normal capacity" />
              <div className="p-4 pl-1" role="img" aria-label="Bar chart of resource availability as a share of normal capacity">
                <ResponsiveContainer width="100%" height={256}>
                  <BarChart data={resourceAvail} layout="vertical" margin={{ top: 4, right: 24, bottom: 0, left: 12 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(27,29,25,0.08)" horizontal={false} />
                    <XAxis type="number" domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fill: '#6C6F66', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" width={116} tick={{ fill: '#3C3F38', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<ChartTip />} cursor={{ fill: 'rgba(27,29,25,0.04)' }} />
                    <Bar dataKey="value" name="Available" radius={[0, 5, 5, 0]} barSize={14}>
                      {resourceAvail.map((r) => (
                        <Cell key={r.name} fill={availColor(r.value)} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Panel>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <Panel>
              <PanelHead title="Recovery feasibility" eyebrow="Operational coverage by strategy" />
              <div className="p-4" role="img" aria-label="Bar chart of operational coverage by recovery strategy">
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={feasChart} margin={{ top: 10, right: 8, bottom: 0, left: -18 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(27,29,25,0.08)" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: '#3C3F38', fontSize: 10 }} axisLine={false} tickLine={false} interval={0} />
                    <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fill: '#6C6F66', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<ChartTip />} cursor={{ fill: 'rgba(27,29,25,0.04)' }} />
                    <Bar dataKey="coverage" name="Coverage" radius={[6, 6, 0, 0]} barSize={38}>
                      {feasChart.map((f) => (
                        <Cell key={f.name} fill={statusStyles[f.status as Status].hex} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
                <p className="mt-1 text-[11px] leading-relaxed text-ink/50">Infeasible strategies show 0% because they cannot run under current constraints.</p>
              </div>
            </Panel>

            <Panel>
              <PanelHead title="Critical dependency chain" eyebrow="Minimum viable operations" action={<Link to="/app/dependencies" className="text-xs font-medium text-copper hover:text-forest">Open map</Link>} />
              <div className="p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-2">
                  {chain.map((c, i) => {
                    const st = c.state;
                    return (
                      <div key={c.id} className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium ${
                            st === 'ok'
                              ? 'border-[#6F8F5E]/40 bg-[#E7EEDF] text-[#38512E]'
                              : st === 'risk'
                                ? 'border-[#E5A044]/45 bg-[#F5E9D3] text-[#7C5210]'
                                : 'border-coral/45 bg-[#F5E1DC] text-[#A2382E]'
                          }`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${st === 'ok' ? 'bg-[#5F8A54]' : st === 'risk' ? 'bg-[#D9952F]' : 'bg-coral'}`} />
                          {c.node.data.label}
                        </span>
                        {i < chain.length - 1 && <ArrowRight size={12} className="text-ink/25" />}
                      </div>
                    );
                  })}
                </div>
                <div className="mt-5 rounded-xl border border-ink/10 bg-white/50 p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-copper">Minimum viable operations</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink/75">
                    <span className="font-semibold text-ink">Online orders + kerbside pickup</span> can restart first, using a shared kitchen and the standby supplier. Dine-in returns only after the premises passes the electrical check.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {['Shared kitchen slot', 'Standby supplier', 'Rented oven', 'Local delivery'].map((r) => (
                      <span key={r} className="rounded-full border border-ink/10 bg-white/70 px-2.5 py-1 text-[11px] text-ink/65">
                        {r}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Panel>
          </div>

          {/* crisis timeline */}
          <Panel>
            <PanelHead title="Crisis timeline" eyebrow="From incident to a live recommendation" action={<span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-copper"><Radio size={11} /> Live</span>} />
            <ol className="grid gap-0 p-4 sm:p-5 md:grid-cols-5">
              {TIMELINE.map((t, i) => {
                const isLast = i === TIMELINE.length - 1;
                return (
                  <li key={t.title} className="relative flex gap-3 pb-6 last:pb-0 md:flex-col md:gap-2 md:pb-0 md:pr-4">
                    {!isLast && <span className="absolute bottom-0 left-[13px] top-7 w-px bg-ink/15 md:left-7 md:right-0 md:top-[13px] md:h-px md:w-auto md:bg-gradient-to-r md:from-ink/20 md:to-ink/5" />}
                    <span
                      className={`relative z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[10px] font-semibold ${
                        isLast ? 'border-champagne bg-champagne text-obsidian' : 'border-ink/20 bg-[#FAF8F2] text-ink/70'
                      }`}
                    >
                      {isLast ? <Zap size={12} /> : `0${i + 1}`}
                    </span>
                    <div>
                      <p className="text-[13px] font-semibold leading-tight text-ink">{t.title}</p>
                      <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink/40">{t.time}</p>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-ink/55">{t.text}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </Panel>
        </div>

        {/* right intelligence panel */}
        <aside className="min-w-0 space-y-5 xl:sticky xl:top-20 xl:self-start">
          <Panel dark>
            <PanelHead dark title="Recommended action" eyebrow="Intelligence panel" action={<span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sage opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-sage" /></span>} />
            <div className="p-5">
              {top ? (
                <>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-champagne px-2.5 py-0.5 font-mono text-[10px] font-semibold text-obsidian">RANK #{top.rank}</span>
                    {active.length > 0 && <span className="rounded-full border border-coral/50 bg-coral/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#F09A8A]">Re-planned</span>}
                  </div>
                  <h3 className="mt-3 text-2xl font-medium leading-tight tracking-tight text-ivory">{top.strategy.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ivory/65">{top.strategy.summary}</p>

                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {[
                      { l: 'Cost', v: inr(top.cost) },
                      { l: 'Time', v: `${top.days} d` },
                      { l: 'Coverage', v: `${top.coverage}%` },
                    ].map((m) => (
                      <div key={m.l} className="rounded-lg border border-white/10 bg-white/[0.04] p-2.5">
                        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ivory/45">{m.l}</p>
                        <p className="mt-1 text-sm font-semibold text-champagne">{m.v}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                    <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-champagne/80">Why this plan</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-ivory/70">
                      {recommendationReason(top)} {top.reasons[top.reasons.length - 1]}.
                    </p>
                  </div>

                  <div className="mt-4 flex flex-col gap-2">
                    <Link to="/app/strategies" className="inline-flex items-center justify-center gap-2 rounded-full bg-champagne px-4 py-2.5 text-[13px] font-semibold text-obsidian transition hover:bg-[#D8C08C]">
                      Open strategy details <ArrowUpRight size={14} />
                    </Link>
                    <Link to="/app/stress" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-[13px] font-medium text-ivory/85 transition hover:border-champagne/50 hover:text-champagne">
                      <Zap size={14} /> Run a stress test
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-coral/50 bg-coral/15 text-[#F09A8A]">
                      <CircleAlert size={17} />
                    </span>
                    <div>
                      <h3 className="text-xl font-medium leading-tight text-ivory">No strategy fits every constraint.</h3>
                      <p className="mt-2 text-sm leading-relaxed text-ivory/65">
                        Every path breaks at least one rule right now. Raise the recovery budget, remove a stress constraint, or change a substitution to reopen a feasible plan.
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-col gap-2">
                    <Link to="/app/stress" className="inline-flex items-center justify-center gap-2 rounded-full bg-champagne px-4 py-2.5 text-[13px] font-semibold text-obsidian transition hover:bg-[#D8C08C]">
                      <Zap size={14} /> Review constraints
                    </Link>
                    <Link to="/app/budget" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-[13px] font-medium text-ivory/85 transition hover:border-champagne/50 hover:text-champagne">
                      <Wallet size={14} /> Adjust the budget
                    </Link>
                  </div>
                </>
              )}
            </div>
          </Panel>

          <Panel dark>
            <PanelHead dark title="Critical alerts" eyebrow={`${baseAlertsLeft.length + 4} open`} />
            <ul className="divide-y divide-white/[0.07]">
              {baseAlertsLeft.map((a, i) => (
                <li key={`live-${i}`} className="flex gap-3 px-5 py-3.5">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-coral" />
                  <div>
                    <p className="text-[13px] font-medium leading-snug text-ivory">{a.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-ivory/55">{a.text}</p>
                  </div>
                </li>
              ))}
              {[
                { title: 'Kitchen equipment unavailable', text: 'Oven and range damaged. Replacement needed to cook.', sev: 'bad' },
                { title: 'Original premises inaccessible', text: 'Electrical safety check pending before dine-in reopens.', sev: 'bad' },
                { title: 'Supplier disruption', text: 'Regular wholesaler cut off. Standby supplier is available.', sev: 'warn' },
                { title: 'Recovery budget constraint', text: `Full repair estimate of ${inr(240_000)} exceeds ${inr(budget)}.`, sev: 'warn' },
              ].map((a) => (
                <li key={a.title} className="flex gap-3 px-5 py-3.5">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${a.sev === 'bad' ? 'bg-coral' : 'bg-[#E5A044]'}`} />
                  <div>
                    <p className="text-[13px] font-medium leading-snug text-ivory">{a.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-ivory/55">{a.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel dark>
            <PanelHead dark title="Latest system updates" eyebrow="Engine log · simulated" />
            <ol className="space-y-3 p-5">
              {updates.map((u, i) => (
                <li key={i} className="flex gap-3 text-xs">
                  <span className="mt-0.5 shrink-0 font-mono text-[10px] text-champagne/70">{u.t}</span>
                  <span className="leading-relaxed text-ivory/65">{u.text}</span>
                </li>
              ))}
            </ol>
          </Panel>
        </aside>
      </div>

      <DashNote>
        All figures are illustrative sample estimates for a simulated flood-hit restaurant. AI reads; rules decide. Final decisions stay with owners and professionals.
      </DashNote>
    </div>
  );
}

export const _unused = { ScanLine, BASELINE_BUDGET, STATUS_LABEL };
