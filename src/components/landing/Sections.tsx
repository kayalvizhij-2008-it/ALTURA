import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ArrowUpRight,
  CircleAlert,
  CircleDollarSign,
  Network,
  PackageX,
  RefreshCw,
  Scale,
  Store,
  MapPin,
  Wrench,
  ChevronDown,
  CalendarClock,
} from 'lucide-react';
import {
  CHALLENGES,
  DIFFERENTIATORS,
  EXPANSION,
  PIPELINE,
  ROADMAP,
  TEAM,
  DEMO_NOTE,
  inr,
  BASELINE_BUDGET,
} from '../../lib/data';
import { Counter, KineticText, Magnetic, Marquee, Reveal, SimBadge, TiltCard } from '../ui/Primitives';

gsap.registerPlugin(ScrollTrigger);

const CHALLENGE_ICONS = [Wrench, PackageX, Store, CircleDollarSign, Network, CalendarClock];
const CHALLENGE_SPANS = [
  'lg:col-span-3 lg:row-span-2',
  'lg:col-span-3',
  'lg:col-span-3',
  'lg:col-span-2',
  'lg:col-span-2',
  'lg:col-span-2',
];

/* ------------------------------ Problem ---------------------------- */

export function Problem() {
  return (
    <section id="problem" className="relative z-10 border-t border-white/5 bg-obsidian px-5 py-24 sm:px-10 sm:py-32">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-coral/[0.06] to-transparent" />
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="eyebrow">01 — The problem</p>
            <h2 className="mt-5 text-balance text-4xl font-light leading-[1.02] tracking-tight sm:text-6xl">
              <KineticText text="A flood does not just close a kitchen." />
              <span className="font-display italic text-champagne">
                <KineticText text="It breaks a chain." delay={0.25} />
              </span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-stone lg:pb-2">
            On the worst day, an owner does not need more data. They need to know what still works, what it costs, and which path is actually possible today.
          </p>
        </div>

        <div className="mt-14 grid gap-4 lg:auto-rows-[minmax(220px,auto)] lg:grid-cols-6">
          {CHALLENGES.map((c, i) => {
            const Icon = CHALLENGE_ICONS[i];
            return (
              <Reveal key={c.n} delay={i * 0.05} className={CHALLENGE_SPANS[i]}>
                <article className="glass-border group relative flex h-full min-h-[220px] flex-col justify-between overflow-hidden rounded-2xl bg-white/[0.025] p-6 transition-colors duration-500 hover:bg-white/[0.05] sm:p-7">
                  <div className="flex items-start justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-full border border-champagne/25 bg-champagne/[0.07] text-champagne transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
                      <Icon size={19} strokeWidth={1.6} />
                    </span>
                    <span className="font-mono text-[11px] tracking-[0.2em] text-stone/60">{c.n}</span>
                  </div>

                  {i === 0 && (
                    <div className="relative my-5 hidden flex-1 items-center justify-center lg:flex">
                      <svg viewBox="0 0 320 130" className="h-auto w-full max-w-[320px]" aria-hidden="true">
                        <defs>
                          <linearGradient id="chg" x1="0" x2="1">
                            <stop offset="0%" stopColor="#C8AE78" />
                            <stop offset="55%" stopColor="#B87954" />
                            <stop offset="100%" stopColor="#D76A58" />
                          </linearGradient>
                        </defs>
                        {[
                          { x: 34, y: 65, l: 'Oven' },
                          { x: 110, y: 30, l: 'Power' },
                          { x: 110, y: 100, l: 'Gas' },
                          { x: 196, y: 65, l: 'Kitchen' },
                          { x: 276, y: 65, l: 'Orders' },
                        ].map((n, k) => (
                          <g key={k}>
                            <circle cx={n.x} cy={n.y} r="7" fill={k === 0 || k === 3 ? '#D76A58' : '#C8AE78'} opacity={0.9} />
                            <circle cx={n.x} cy={n.y} r="14" fill="none" stroke={k === 0 || k === 3 ? '#D76A58' : '#C8AE78'} opacity={0.25} />
                            <text x={n.x} y={n.y + 28} textAnchor="middle" fill="#A7AAA0" fontSize="9" fontFamily="monospace">
                              {n.l}
                            </text>
                          </g>
                        ))}
                        <path d="M41 65 L103 30 M41 65 L103 100 M117 30 L189 65 M117 100 L189 65 M196 65 L269 65" stroke="url(#chg)" strokeWidth="1.2" strokeDasharray="4 5" fill="none" />
                        <line x1="226" y1="45" x2="250" y2="85" stroke="#D76A58" strokeWidth="2" />
                        <line x1="250" y1="45" x2="226" y2="85" stroke="#D76A58" strokeWidth="2" />
                      </svg>
                    </div>
                  )}

                  {i === 3 && (
                    <div className="my-4 hidden lg:block">
                      <div className="flex h-3 w-full overflow-hidden rounded-full bg-white/5">
                        <span className="h-full w-[44%] bg-champagne" />
                        <span className="h-full w-[38%] bg-copper" />
                        <span className="h-full w-[18%] bg-white/10" />
                      </div>
                      <div className="mt-2 flex justify-between font-mono text-[10px] text-stone/70">
                        <span>Repairs 44%</span>
                        <span>Rent 38%</span>
                        <span>Reserve 18%</span>
                      </div>
                    </div>
                  )}

                  {i === 5 && (
                    <div className="my-5 hidden flex-wrap items-center gap-2 lg:flex">
                      {['Day 1 · Partner confirmed', 'Day 2 · Plan ranked #1', 'Day 3 · Partner drops out', 'Day 3 · Plan recalculated'].map((t, k) => (
                        <span
                          key={t}
                          className={`rounded-full border px-3 py-1.5 text-xs ${
                            k === 2
                              ? 'border-coral/40 bg-coral/10 text-coral'
                              : k === 3
                                ? 'border-sage/40 bg-sage/10 text-sage'
                                : 'border-white/10 bg-white/[0.03] text-stone'
                          }`}
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}

                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-champagne/80">{c.stat}</span>
                    <h3 className="mt-2 text-2xl font-medium tracking-tight sm:text-[26px]">{c.title}</h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-stone">{c.text}</p>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------- Marquee band -------------------------- */

export function TickerBand() {
  return (
    <div className="relative z-10 border-y border-white/5 bg-obsidian/70 py-5 backdrop-blur-md">
      <Marquee
        items={[
          'AI reads. Rules decide.',
          'Flood',
          'Fire',
          'Power cut',
          'Supply shock',
          'Rent a kitchen',
          'Share a partner',
          'Switch to delivery',
          'Recover in days, not months',
        ]}
      />
    </div>
  );
}

/* --------------------------- How it works --------------------------- */

function StepCard({ step, index, total }: { step: (typeof PIPELINE)[number]; index: number; total: number }) {
  return (
    <article className="glass-border relative flex h-full w-[78vw] shrink-0 flex-col justify-between overflow-hidden rounded-2xl bg-white/[0.035] p-7 sm:w-[420px] sm:p-9">
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-champagne/10 blur-3xl" />
      <div className="flex items-center justify-between">
        <span className="rounded-full border border-champagne/30 bg-champagne/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-champagne">{step.tag}</span>
        <span className="font-display text-5xl italic text-white/10">{step.n}</span>
      </div>
      <div className="mt-14">
        <p className="font-mono text-[11px] tracking-[0.2em] text-stone/60">
          STEP {index + 1} / {total}
        </p>
        <h3 className="mt-3 text-3xl font-medium leading-tight tracking-tight sm:text-4xl">{step.title}</h3>
        <p className="mt-4 text-[15px] leading-relaxed text-stone">{step.text}</p>
      </div>
      <div className="mt-10 flex items-center gap-3">
        <div className="h-px flex-1 bg-gradient-to-r from-champagne/60 to-transparent" />
        <span className="h-1.5 w-1.5 rotate-45 bg-champagne" />
      </div>
    </article>
  );
}

export function HowItWorks() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [desktop, setDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const update = () => setDesktop(mq.matches && !reduced);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!desktop) return;
    const wrap = wrapRef.current;
    const track = trackRef.current;
    if (!wrap || !track) return;
    const ctx = gsap.context(() => {
      const dist = Math.max(0, track.scrollWidth - window.innerWidth + 48);
      gsap.to(track, {
        x: -dist,
        ease: 'none',
        scrollTrigger: {
          trigger: wrap,
          start: 'top top',
          end: () => '+=' + dist + 200,
          scrub: 1,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
    }, wrap);
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => {
      window.clearTimeout(t);
      ctx.revert();
    };
  }, [desktop]);

  const header = (
    <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
      <div>
        <p className="eyebrow">02 — How it works</p>
        <h2 className="mt-4 max-w-3xl text-balance text-4xl font-light leading-[1.03] tracking-tight sm:text-6xl">
          Seven steps from <span className="font-display italic text-champagne">chaos</span> to a clear next move.
        </h2>
      </div>
      <div className="flex items-center gap-3 text-sm text-stone">
        <span className="font-mono text-[11px] uppercase tracking-[0.2em]">{desktop ? 'Scroll to move sideways' : 'Scroll down'}</span>
        <ArrowRight size={16} className="text-champagne" />
      </div>
    </div>
  );

  if (!desktop) {
    return (
      <section id="how" className="relative z-10 bg-obsidian px-5 py-24 sm:px-10">
        <div className="mx-auto max-w-7xl">
          {header}
          <div className="mt-12 flex flex-col gap-4">
            {PIPELINE.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.04}>
                <div className="[&>article]:h-auto [&>article]:w-full">
                  <StepCard step={s} index={i} total={PIPELINE.length} />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="how" ref={wrapRef} className="relative z-10 h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian/80 via-obsidian/40 to-obsidian/85" />
      <div className="relative flex h-full flex-col justify-center">
        <div className="mx-auto w-full max-w-7xl px-10">{header}</div>
        <div ref={trackRef} className="mt-10 flex w-max gap-6 px-10 will-change-transform">
          {PIPELINE.map((s, i) => (
            <div key={s.n} className="h-[56vh] min-h-[420px]">
              <StepCard step={s} index={i} total={PIPELINE.length} />
            </div>
          ))}
          <div className="flex h-[56vh] min-h-[420px] w-[360px] shrink-0 flex-col justify-center rounded-2xl border border-dashed border-champagne/30 p-9">
            <p className="font-display text-3xl italic leading-snug text-ivory">"AI reads. Rules decide."</p>
            <p className="mt-4 text-sm leading-relaxed text-stone">
              A language model reads the incident. A rule engine checks funds, time and access. Every result can be explained.
            </p>
            <Link to="/app" className="btn-gold mt-8 self-start">
              Open the demo <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* --------------------------- Engine preview ------------------------- */

export function EnginePreview() {
  return (
    <section className="relative z-10 bg-obsidian px-5 py-24 sm:px-10 sm:py-32">
      <div className="mx-auto max-w-7xl">
        <div className="glass-border relative overflow-hidden rounded-[28px] bg-gradient-to-br from-forest/70 via-obsidian to-obsidian p-8 sm:p-12 lg:p-16">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-champagne/15 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-olive/40 blur-[110px]" />

          <div className="relative grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <p className="eyebrow">03 — The engine</p>
              <h2 className="mt-5 text-balance text-4xl font-light leading-[1.04] tracking-tight sm:text-5xl lg:text-6xl">
                Read the crisis. Map the chain. <span className="font-display italic text-champagne">Decide what is possible.</span>
              </h2>
              <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-stone">
                The command centre turns a flooded restaurant into a structured recovery plan. Six modules, one shared rule engine, and a stress tester that proves the plan still holds when the day gets worse.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Magnetic>
                  <Link to="/app" className="btn-gold">
                    Launch Interactive Demo <ArrowUpRight size={16} />
                  </Link>
                </Magnetic>
                <Magnetic>
                  <Link to="/app/stress" className="btn-ghost">
                    Try the stress tester <RefreshCw size={15} />
                  </Link>
                </Magnetic>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <SimBadge />
                <span className="text-xs text-stone/70">{DEMO_NOTE}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { k: 'Recovery budget', v: inr(BASELINE_BUDGET), s: 'Owner’s available funds' },
                { k: 'Strategies compared', v: '4', s: 'Ranked by rules, not guesses' },
                { k: 'Top plan (before shock)', v: 'Partner kitchen', s: '₹42,000 · 2 days · 55% coverage' },
                { k: 'After partner drops out', v: 'Temp. location', s: '₹1,35,000 · 7 days · 75% coverage' },
              ].map((tile, i) => (
                <Reveal key={tile.k} delay={i * 0.07}>
                  <div className={`rounded-2xl border border-white/10 bg-white/[0.035] p-5 ${i === 2 ? 'border-sage/25' : ''} ${i === 3 ? 'border-champagne/30' : ''}`}>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-stone/70">{tile.k}</p>
                    <p className={`mt-3 text-xl font-medium leading-tight sm:text-2xl ${i === 3 ? 'text-champagne' : 'text-ivory'}`}>{tile.v}</p>
                    <p className="mt-2 text-xs leading-relaxed text-stone">{tile.s}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------- Differentiators ------------------------- */

const ICONS: Record<string, typeof Scale> = { Scale, Network, RefreshCw, Store, MapPin };

export function Differentiators() {
  return (
    <section id="differentiators" className="relative z-10 border-t border-white/5 bg-obsidian px-5 py-24 sm:px-10 sm:py-32">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="eyebrow">04 — What makes ALTURA different</p>
            <h2 className="mt-5 text-balance text-4xl font-light leading-[1.03] tracking-tight sm:text-6xl">
              A recovery engine, <span className="font-display italic text-champagne">not a report generator.</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-stone">
            Every feature exists for one moment: an owner, at night, with limited funds, who needs a plan that still works tomorrow.
          </p>
        </div>

        <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-6">
          {DIFFERENTIATORS.map((d, i) => {
            const Icon = ICONS[d.icon] ?? Scale;
            const span = i === 0 ? 'lg:col-span-3 lg:row-span-2' : i === 1 ? 'lg:col-span-3' : i === 2 ? 'lg:col-span-3' : 'lg:col-span-3';
            return (
              <Reveal key={d.title} delay={i * 0.06} className={span}>
                <TiltCard className="h-full">
                  <article
                    className={`glass-border relative flex h-full flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-white/[0.055] to-white/[0.015] p-7 ${
                      i === 0 ? 'min-h-[300px] lg:min-h-[460px]' : 'min-h-[220px]'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <span className="grid h-12 w-12 place-items-center rounded-xl border border-champagne/25 bg-champagne/10 text-champagne">
                        <Icon size={21} strokeWidth={1.5} />
                      </span>
                      <span className="font-mono text-[11px] tracking-[0.2em] text-stone/50">0{i + 1}</span>
                    </div>
                    <div className="mt-8">
                      <h3 className={`font-medium tracking-tight ${i === 0 ? 'text-3xl leading-tight sm:text-[40px]' : 'text-2xl'}`}>{d.title}</h3>
                      <p className={`mt-3 leading-relaxed text-stone ${i === 0 ? 'max-w-md text-base' : 'text-sm'}`}>{d.text}</p>
                    </div>
                    {i === 0 && (
                      <div className="mt-8 flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em]">
                        <span className="rounded-full border border-champagne/30 px-3 py-1 text-champagne">1 · AI reads</span>
                        <span className="text-stone/50">→</span>
                        <span className="rounded-full border border-sage/30 px-3 py-1 text-sage">2 · Rules decide</span>
                        <span className="text-stone/50">→</span>
                        <span className="rounded-full border border-white/15 px-3 py-1 text-ivory/80">3 · Owner chooses</span>
                      </div>
                    )}
                  </article>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ Impact ------------------------------ */

export function Impact() {
  return (
    <section className="relative z-10 border-t border-white/5 bg-obsidian px-5 py-20 sm:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <p className="eyebrow">05 — Why it matters</p>
            <h2 className="mt-4 text-balance text-3xl font-light leading-tight tracking-tight sm:text-5xl">
              One clear next step, <span className="font-display italic text-champagne">when it matters most.</span>
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
            {[
              { v: <Counter to={6} />, l: 'core modules in one engine' },
              { v: <Counter to={7} />, l: 'steps from intake to recommendation' },
              { v: <Counter to={4} />, l: 'recovery strategies ranked side by side' },
              { v: '<10s', l: 'to re-plan after a constraint changes' },
            ].map((s, i) => (
              <Reveal key={i} delay={i * 0.07}>
                <p className="font-display text-5xl font-light text-champagne sm:text-6xl">{s.v}</p>
                <p className="mt-2 text-xs leading-relaxed text-stone">{s.l}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ Roadmap ----------------------------- */

export function Roadmap() {
  return (
    <section id="roadmap" className="relative z-10 border-t border-white/5 bg-obsidian px-5 py-24 sm:px-10 sm:py-32">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="eyebrow">06 — Roadmap & scalability</p>
            <h2 className="mt-5 text-balance text-4xl font-light leading-[1.03] tracking-tight sm:text-6xl">
              Start with one flood-hit kitchen. <span className="font-display italic text-champagne">Scale to every small business.</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-stone">
            The prototype is the first checkpoint. The rule engine and dependency model are built to accept new crisis types, resource lists and cities.
          </p>
        </div>

        <div className="relative mt-16">
          <div className="absolute left-0 right-0 top-[22px] hidden h-px bg-gradient-to-r from-transparent via-champagne/40 to-transparent lg:block" />
          <div className="grid gap-5 lg:grid-cols-4">
            {ROADMAP.map((p, i) => (
              <Reveal key={p.phase} delay={i * 0.08}>
                <div className="relative flex flex-col">
                  <div className="mb-6 flex items-center gap-3">
                    <span className="relative z-10 grid h-11 w-11 place-items-center rounded-full border border-champagne/40 bg-obsidian font-mono text-xs text-champagne">
                      0{i + 1}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-stone/60">{p.period}</span>
                  </div>
                  <div className="glass flex-1 rounded-2xl p-6">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-champagne/80">{p.phase}</p>
                    <h3 className="mt-2 text-2xl font-medium tracking-tight">{p.title}</h3>
                    <ul className="mt-5 space-y-3">
                      {p.items.map((it) => (
                        <li key={it} className="flex items-start gap-2.5 text-sm leading-relaxed text-stone">
                          <span className="mt-2 h-1 w-1 shrink-0 rotate-45 bg-champagne" />
                          {it}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="mt-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-stone/60">Future expansion</p>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {EXPANSION.map((e, i) => (
              <Reveal key={e.title} delay={i * 0.07}>
                <div className="group flex items-start justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-6 transition hover:border-champagne/35 hover:bg-white/[0.045]">
                  <div>
                    <h3 className="text-lg font-medium">{e.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-stone">{e.text}</p>
                  </div>
                  <ArrowUpRight size={18} className="mt-1 shrink-0 text-stone/40 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-champagne" />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ Footer ------------------------------ */

export function SiteFooter() {
  return (
    <footer id="team" className="relative z-10 overflow-hidden border-t border-white/10 bg-obsidian px-5 pb-10 pt-24 sm:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="eyebrow">Team INNOVNEXA · Chennai Institute of Technology</p>
            <p className="mt-6 max-w-2xl font-display text-3xl font-light italic leading-snug text-ivory sm:text-5xl">
              "When one way forward disappears, discover another."
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Magnetic>
                <Link to="/app" className="btn-gold">
                  Launch Interactive Demo <ArrowUpRight size={16} />
                </Link>
              </Magnetic>
              <Magnetic>
                <Link to="/app/reports" className="btn-ghost">
                  View sample report <ChevronDown size={15} className="-rotate-90" />
                </Link>
              </Magnetic>
            </div>
          </div>

          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-stone/60">Built by</p>
            <ul className="mt-5 divide-y divide-white/10 border-y border-white/10">
              {TEAM.map((t, i) => (
                <li key={t.name} className="flex items-center justify-between gap-4 py-4">
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-[11px] text-champagne/70">0{i + 1}</span>
                    <span className="text-lg font-medium">{t.name}</span>
                  </div>
                  <span className="hidden text-right text-xs text-stone sm:block">{t.role}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-stone">Chennai Institute of Technology · Hackathon Theme 04 — Worst Day Ever</p>
          </div>
        </div>

        <div className="relative mt-20 select-none overflow-hidden">
          <p className="whitespace-nowrap text-center text-[19vw] font-semibold leading-[0.8] tracking-[-0.04em] text-white/[0.045]" aria-hidden="true">
            ALTURA
          </p>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-xs text-stone/70 sm:flex-row">
          <span>© 2026 Team INNOVNEXA · ALTURA — Intelligent Crisis Recovery & Alternative Decision Engine</span>
          <span>{DEMO_NOTE} Master's crisis prototype · simulated data only.</span>
        </div>
      </div>
    </footer>
  );
}

export { CircleAlert };
