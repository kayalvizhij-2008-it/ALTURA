import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Building2, Check, Clock, MapPin, Route, ShieldAlert, Sparkles, Truck, Utensils } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { ALTERNATIVES, inr, type Alternative } from '../../lib/data';
import { altCostOf } from '../../lib/engine';
import { DashNote, PageHeader, Panel, PanelHead, StatusPill, dashBtn } from './ui';
import { SimBadge } from '../ui/Primitives';

const GROUPS: { id: 'S2' | 'S3'; group: 'equipment' | 'kitchen'; title: string; strategy: string; unavailable: string; original: string; icon: typeof Utensils }[] = [
  {
    id: 'S2',
    group: 'equipment',
    title: 'Replacement for damaged equipment',
    strategy: 'Temporary location plan',
    unavailable: 'Industrial oven (water damaged)',
    original: 'Commercial kitchen equipment',
    icon: Utensils,
  },
  {
    id: 'S3',
    group: 'kitchen',
    title: 'Replacement for kitchen access',
    strategy: 'Online + delivery plan',
    unavailable: 'Own kitchen closed by flood damage',
    original: 'Kitchen access',
    icon: Building2,
  },
];

const AVAIL_STYLE: Record<Alternative['availability'], string> = {
  available: 'border-[#6F8F5E]/45 bg-[#9BC58A]/20 text-[#38512E]',
  limited: 'border-[#E5A044]/50 bg-[#E5A044]/15 text-[#7C5210]',
  depends: 'border-coral/40 bg-coral/10 text-[#A2382E]',
};

const AVAIL_LABEL: Record<Alternative['availability'], string> = {
  available: 'Available',
  limited: 'Limited',
  depends: 'Depends on a partner',
};

export default function Substitution() {
  const { subs, setSub, evals, events, costOverrides, toast } = useAppStore();
  const costOf = (alt: Alternative) => altCostOf(alt, costOverrides);

  const selectedByGroup = useMemo(() => {
    const map: Record<'S2' | 'S3', Alternative> = {
      S2: ALTERNATIVES.find((a) => a.id === subs.S2) ?? ALTERNATIVES[0],
      S3: ALTERNATIVES.find((a) => a.id === subs.S3) ?? ALTERNATIVES[2],
    };
    return map;
  }, [subs]);

  const evalOf = (id: 'S2' | 'S3') => evals.find((e) => e.strategy.id === id);

  const choose = (g: 'S2' | 'S3', alt: Alternative) => {
    setSub(g, alt.id);
    toast(`${alt.shortName} selected`, `Applied to the ${g === 'S2' ? 'temporary location' : 'online + delivery'} plan. Cost and ranking update now.`, 'sage');
  };

  return (
    <div>
      <PageHeader
        eyebrow="Module 05 · Resource Substitution"
        title="When a resource is gone, find what replaces it."
        desc="The flood damaged the oven and closed the kitchen. These alternatives are simulated local options. Pick one for each gap and the strategy engine re-prices every plan at once."
        right={<SimBadge dark />}
      />

      {/* live summary */}
      <div className="mb-5 grid gap-3 md:grid-cols-2">
        {GROUPS.map((g) => {
          const alt = selectedByGroup[g.id];
          const e = evalOf(g.id);
          const Icon = g.icon;
          return (
            <Panel key={g.id} className="p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-champagne/50 bg-champagne/15 text-copper">
                    <Icon size={17} />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-copper">{g.strategy} · {g.id}</p>
                    <p className="mt-1 text-sm font-semibold leading-tight text-ink">{alt.name}</p>
                    <p className="mt-1 text-[11px] text-ink/55">Replaces: {g.unavailable}</p>
                  </div>
                </div>
                {e && <StatusPill status={e.status} size="xs" />}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white/60 px-3 py-1 text-[11px] text-ink/70">
                  <Clock size={12} className="text-copper" /> {alt.etaDays} {alt.etaDays === 1 ? 'day' : 'days'} to set up
                </span>
                {e && (
                  <span className="rounded-full border border-ink/10 bg-white/60 px-3 py-1 font-mono text-[11px] font-medium text-ink">
                    Plan total {inr(e.cost)}
                  </span>
                )}
                {e?.missing.length ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-coral/40 bg-coral/10 px-3 py-1 text-[11px] text-[#A2382E]">
                    <ShieldAlert size={12} /> Missing: {e.missing.join(', ').replace(/_/g, ' ')}
                  </span>
                ) : (
                  e && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6F8F5E]/40 bg-[#9BC58A]/15 px-3 py-1 text-[11px] text-[#38512E]">
                      <Check size={12} /> Resources available
                    </span>
                  )
                )}
              </div>
            </Panel>
          );
        })}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="min-w-0 space-y-5">
          {GROUPS.map((g) => {
            const alts = ALTERNATIVES.filter((a) => a.group === g.group);
            return (
              <Panel key={g.id}>
                <PanelHead
                  title={g.title}
                  eyebrow={`${g.id} · ${g.original} is unavailable`}
                  action={
                    <span className="hidden rounded-full border border-ink/10 bg-white/60 px-3 py-1 text-[11px] text-ink/60 sm:inline-flex">
                      {alts.length} simulated alternatives
                    </span>
                  }
                />
                <div className="grid gap-3 p-4 sm:grid-cols-2">
                  {alts.map((alt) => {
                    const active = subs[g.id] === alt.id;
                    const blocked =
                      (alt.requires.includes('partner') && events.partnerDown) ||
                      (alt.requires.includes('supplier_alt') && events.supplierDown);
                    return (
                      <motion.article
                        key={alt.id}
                        layout
                        className={`relative flex flex-col rounded-xl border p-4 transition ${
                          active
                            ? 'border-champagne bg-champagne/[0.12] shadow-[0_14px_40px_-24px_rgba(184,121,84,0.7)]'
                            : 'border-ink/10 bg-white/50 hover:border-ink/25'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold leading-tight text-ink">{alt.name}</p>
                            <p className="mt-0.5 text-[11px] text-ink/55">{alt.group === 'equipment' ? 'Equipment alternative' : 'Kitchen alternative'}</p>
                          </div>
                          <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium ${AVAIL_STYLE[alt.availability]}`}>
                            {AVAIL_LABEL[alt.availability]}
                          </span>
                        </div>

                        <p className="mt-3 flex-1 text-xs leading-relaxed text-ink/65">{alt.description}</p>

                        <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                          <div className="rounded-lg border border-ink/10 bg-white/60 px-2.5 py-2">
                            <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-ink/40">Est. cost</p>
                            <p className="mt-0.5 font-semibold text-ink">{inr(costOf(alt))}</p>
                          </div>
                          <div className="rounded-lg border border-ink/10 bg-white/60 px-2.5 py-2">
                            <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-ink/40">Set up</p>
                            <p className="mt-0.5 font-semibold text-ink">{alt.etaDays} d</p>
                          </div>
                          <div className="rounded-lg border border-ink/10 bg-white/60 px-2.5 py-2">
                            <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-ink/40">Compatibility</p>
                            <p className="mt-0.5 font-semibold text-ink">{alt.compatibility}%</p>
                          </div>
                        </div>

                        <div className="mt-3 h-1 overflow-hidden rounded-full bg-ink/10">
                          <div className="h-full rounded-full bg-copper transition-all duration-700" style={{ width: `${alt.compatibility}%` }} />
                        </div>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {alt.requires.length === 0 ? (
                            <span className="rounded-full border border-ink/10 bg-white/70 px-2.5 py-1 text-[10px] text-ink/60">No extra dependency</span>
                          ) : (
                            alt.requires.map((r) => (
                              <span key={r} className="rounded-full border border-ink/10 bg-white/70 px-2.5 py-1 text-[10px] text-ink/60">
                                Needs: {r.replace(/_/g, ' ')}
                              </span>
                            ))
                          )}
                        </div>

                        {blocked && (
                          <p className="mt-3 rounded-lg border border-coral/40 bg-coral/10 px-3 py-2 text-[11px] leading-relaxed text-[#A2382E]">
                            A stress constraint blocks a dependency of this option. It stays selectable, but the plan will show as infeasible.
                          </p>
                        )}

                        <div className="mt-4 flex items-center justify-between gap-2">
                          <p className="text-[11px] leading-relaxed text-ink/50">{alt.feasibility}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => choose(g.id, alt)}
                          className={`mt-3 w-full ${active ? dashBtn.primary : dashBtn.ghost}`}
                          aria-pressed={active}
                        >
                          {active ? (
                            <>
                              <Check size={14} /> Applied to {g.id}
                            </>
                          ) : (
                            <>Use this option <ArrowRight size={14} /></>
                          )}
                        </button>
                      </motion.article>
                    );
                  })}
                </div>
              </Panel>
            );
          })}
        </div>

        {/* map */}
        <aside className="min-w-0 space-y-5 xl:sticky xl:top-20 xl:self-start">
          <Panel>
            <PanelHead title="Local alternative map" eyebrow="Stylised · positions are illustrative" action={<span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-copper"><MapPin size={11} /> Chennai</span>} />
            <div className="p-4">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-ink/15 bg-forest">
                {/* stylised roads and water */}
                <div
                  className="absolute inset-0 opacity-40"
                  style={{
                    backgroundImage:
                      'linear-gradient(rgba(241,238,229,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(241,238,229,0.07) 1px, transparent 1px)',
                    backgroundSize: '32px 32px',
                  }}
                />
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
                  <path d="M-2 62 C 22 54, 38 70, 58 60 S 86 44, 102 50" fill="none" stroke="rgba(155,172,138,0.35)" strokeWidth="4" />
                  <path d="M-2 62 C 22 54, 38 70, 58 60 S 86 44, 102 50" fill="none" stroke="rgba(200,174,120,0.5)" strokeWidth="0.5" strokeDasharray="2 2" />
                  <path d="M30 -2 C 34 24, 24 46, 38 72 S 52 92, 50 102" fill="none" stroke="rgba(241,238,229,0.14)" strokeWidth="2.5" />
                  <path d="M76 -2 C 70 22, 80 44, 72 68 S 66 90, 70 102" fill="none" stroke="rgba(241,238,229,0.12)" strokeWidth="2" />
                  {ALTERNATIVES.map((a) => (
                    <line
                      key={a.id}
                      x1="50"
                      y1="50"
                      x2={a.map.x}
                      y2={a.map.y}
                      stroke={subs[a.strategyId] === a.id ? '#C8AE78' : 'rgba(241,238,229,0.14)'}
                      strokeWidth={subs[a.strategyId] === a.id ? 0.8 : 0.4}
                      strokeDasharray={subs[a.strategyId] === a.id ? undefined : '2 2'}
                    />
                  ))}
                </svg>

                {/* flood-hit original */}
                <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
                  <div className="relative flex flex-col items-center">
                    <span className="relative grid h-9 w-9 place-items-center rounded-full border border-coral bg-[#2A1B18] text-coral">
                      <span className="absolute inset-0 pulse-ring rounded-full text-coral" />
                      <ShieldAlert size={16} />
                    </span>
                    <span className="mt-1.5 whitespace-nowrap rounded-full bg-obsidian/85 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-coral">
                      Original kitchen · closed
                    </span>
                  </div>
                </div>

                {ALTERNATIVES.map((a) => {
                  const active = subs[a.strategyId] === a.id;
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => choose(a.strategyId, a)}
                      style={{ left: `${a.map.x}%`, top: `${a.map.y}%` }}
                      className="group absolute z-20 -translate-x-1/2 -translate-y-1/2"
                      aria-label={`Select ${a.name}`}
                      aria-pressed={active}
                    >
                      <span
                        className={`grid h-8 w-8 place-items-center rounded-full border text-[10px] font-semibold transition ${
                          active
                            ? 'scale-110 border-champagne bg-champagne text-obsidian shadow-[0_0_0_5px_rgba(200,174,120,0.2)]'
                            : 'border-ivory/30 bg-forest/90 text-ivory/75 group-hover:border-champagne/70 group-hover:text-champagne'
                        }`}
                      >
                        {a.shortName.slice(0, 1)}
                      </span>
                      <span
                        className={`absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em] transition ${
                          active ? 'bg-champagne text-obsidian' : 'bg-obsidian/80 text-ivory/70'
                        }`}
                      >
                        {a.shortName}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-ink/55">
                <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-coral" /> Flood-hit kitchen</span>
                <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-champagne" /> Selected alternative</span>
                <span className="inline-flex items-center gap-1.5"><Truck size={12} className="text-copper" /> Route shown as a straight guide line</span>
              </div>
            </div>
          </Panel>

          <Panel dark>
            <PanelHead dark title="Selection summary" eyebrow="Live rule check" />
            <div className="space-y-4 p-5">
              {GROUPS.map((g) => {
                const alt = selectedByGroup[g.id];
                const e = evalOf(g.id);
                return (
                  <div key={g.id} className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-champagne/80">{g.id} · {alt.shortName}</p>
                      {e && <StatusPill status={e.status} dark size="xs" />}
                    </div>
                    <ul className="mt-2.5 space-y-1.5 text-xs text-ivory/70">
                      <li className="flex justify-between gap-3"><span className="text-ivory/45">Base strategy</span><span>{e ? inr(e.cost - (e.alt?.cost ?? 0)) : '—'}</span></li>
                      <li className="flex justify-between gap-3"><span className="text-ivory/45">Alternative</span><span>{inr(costOf(alt))}</span></li>
                      <li className="flex justify-between gap-3 border-t border-white/10 pt-1.5 font-medium text-ivory"><span>Plan total</span><span className="text-champagne">{e ? inr(e.cost) : '—'}</span></li>
                    </ul>
                  </div>
                );
              })}
              <Link to="/app/strategies" className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-champagne px-4 py-2.5 text-[13px] font-semibold text-obsidian transition hover:bg-[#D8C08C]">
                <Sparkles size={14} /> See updated ranking
              </Link>
            </div>
          </Panel>

          <Panel>
            <PanelHead title="Note on these options" eyebrow="Simulated alternatives" />
            <p className="p-5 text-xs leading-relaxed text-ink/60">
              Rental prices, partner kitchens and shared kitchens are illustrative. Real options must be checked with local suppliers, licences and food-safety rules.
            </p>
          </Panel>
        </aside>
      </div>

      <DashNote />
    </div>
  );
}
