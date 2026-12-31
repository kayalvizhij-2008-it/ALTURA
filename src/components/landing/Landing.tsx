import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Lenis from 'lenis';
import { ArrowDown, ArrowUpRight, Menu, X } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { Logo, Magnetic } from '../ui/Primitives';
import { Problem, TickerBand, HowItWorks, EnginePreview, Differentiators, Impact, Roadmap, SiteFooter } from './Sections';

const LandingScene = lazy(() => import('../three/LandingScene'));

const EASE = [0.16, 1, 0.3, 1] as [number, number, number, number];

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

const SCENES = [
  {
    n: '01',
    tag: 'Normal business',
    title: 'A normal evening at Kayal Kitchen.',
    text: 'Stock is moving, the kitchen is running, and every dependency is quietly doing its job.',
    chips: ['Kitchen online', 'Stock healthy', '4 tables served'],
  },
  {
    n: '02',
    tag: 'The crisis',
    title: 'The flood.',
    text: 'Water enters the kitchen overnight. The oven is damaged, ₹32,000 of stock is lost, and the premises is closed by morning.',
    chips: ['Oven damaged', 'Premises closed', 'Stock lost'],
  },
  {
    n: '03',
    tag: 'Intelligence activation',
    title: 'ALTURA reads the chain.',
    text: 'The engine reads the incident and maps every dependency: equipment, power, gas, suppliers, stock, staff and transport.',
    chips: ['18 nodes mapped', '6 critical dependencies', '₹1.8L budget checked'],
  },
  {
    n: '04',
    tag: 'Alternative paths',
    title: 'Four ways forward.',
    text: 'Rules test each path against funds, time and access. Repair, relocate, go online, or partner; each path gets a cost, a speed and a coverage.',
    chips: ['Repair premises', 'Temporary location', 'Online + delivery', 'Partner restaurant'],
  },
  {
    n: '05',
    tag: 'Adaptive recovery',
    title: 'When one way forward disappears, discover another.',
    text: 'The partner restaurant drops out. Strategy 4 is marked infeasible, and the network reroutes to the temporary location plan in seconds.',
    chips: ['Partner unavailable', 'Strategy 4 → infeasible', 'New #1: temporary location'],
  },
];

const NAV = [
  { label: 'The problem', id: 'problem' },
  { label: 'How it works', id: 'how' },
  { label: 'The engine', id: 'engine' },
  { label: 'Why ALTURA', id: 'differentiators' },
  { label: 'Roadmap', id: 'roadmap' },
];

/* ------------------------------ Intro ------------------------------ */

function Intro({ onDone }: { onDone: () => void }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const dur = 1700;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      setCount(Math.round(100 * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(tick);
      else window.setTimeout(onDone, 320);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  const words = ['Reading the storm', 'Mapping dependencies', 'Testing the rules', 'Finding another way'];

  return (
    <motion.div
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-obsidian px-6"
      exit={{ y: '-100%', transition: { duration: 0.9, ease: EASE } }}
      aria-hidden="true"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_60%,rgba(200,174,120,0.16),transparent_58%)]" />
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EASE }}
        className="relative flex flex-col items-center"
      >
        <span className="grid h-16 w-16 place-items-center rounded-2xl border border-champagne/40 bg-champagne/10">
          <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
            <path d="M16 4 27 28h-5.6L19.3 23h-6.6L10.6 28H5L16 4Zm0 9.4L14.1 18h3.8L16 13.4Z" fill="#C8AE78" />
          </svg>
        </span>
        <p className="mt-6 text-2xl font-semibold tracking-[0.42em] text-ivory">ALTURA</p>
        <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.3em] text-stone/70">Intelligent crisis recovery</p>

        <div className="mt-10 h-px w-64 overflow-hidden bg-white/10 sm:w-80">
          <div className="h-full bg-champagne transition-[width] duration-100" style={{ width: `${count}%` }} />
        </div>
        <div className="mt-4 flex w-64 items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-stone/70 sm:w-80">
          <AnimatePresence mode="wait">
            <motion.span key={Math.min(3, Math.floor(count / 26))} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {words[Math.min(3, Math.floor(count / 26))]}
            </motion.span>
          </AnimatePresence>
          <span className="text-champagne">{count}%</span>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ----------------------------- Static sky -------------------------- */

function StaticSky() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-obsidian" aria-hidden="true">
      <div className="absolute -left-1/4 top-1/4 h-[70vh] w-[70vh] rounded-full bg-forest/70 blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-5%] h-[60vh] w-[60vh] rounded-full bg-copper/25 blur-[130px]" />
      <div className="absolute left-1/3 top-[10%] h-[40vh] w-[40vh] rounded-full bg-champagne/10 blur-[100px]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(200,174,120,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(200,174,120,0.05)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_75%)]" />
    </div>
  );
}

/* ------------------------------ Landing ----------------------------- */

export default function Landing() {
  const { lite } = useAppStore();
  const [booted, setBooted] = useState(lite);
  const [webgl, setWebgl] = useState(true);
  const [scene, setScene] = useState(0);
  const [inStory, setInStory] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [wide, setWide] = useState(false);
  const [idle, setIdle] = useState(false);
  const progress = useRef(0);
  const storyRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    setWebgl(hasWebGL());
  }, []);

  // Load the 3D scene only on wide screens and after the page is idle.
  // Phones get the light static sky instead of the heavy Three.js bundle.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setWide(mq.matches);
    update();
    mq.addEventListener('change', update);

    const w = window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    let idleId = 0;
    let timer = 0;
    if (typeof w.requestIdleCallback === 'function') {
      idleId = w.requestIdleCallback(() => setIdle(true), { timeout: 2000 });
    } else {
      timer = window.setTimeout(() => setIdle(true), 500);
    }
    return () => {
      mq.removeEventListener('change', update);
      if (typeof w.cancelIdleCallback === 'function' && idleId) w.cancelIdleCallback(idleId);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  // smooth scroll + story progress
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lenis: Lenis | null = null;
    let raf = 0;
    if (!reduced) {
      lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.95, touchMultiplier: 1.4 });
      lenisRef.current = lenis;
      const loop = (time: number) => {
        lenis?.raf(time);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }

    const update = () => {
      const el = storyRef.current;
      setScrolled(window.scrollY > 40);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / total));
      progress.current = p;
      setScene(Math.min(4, Math.floor(p * 5.0001)));
      setInStory(rect.top <= 0 && rect.bottom > window.innerHeight * 0.4);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    lenis?.on('scroll', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update);
      cancelAnimationFrame(raf);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollToId = useCallback((id: string) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) lenisRef.current.scrollTo(el, { offset: -64, duration: 1.2 });
    else el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const jumpToScene = useCallback((i: number) => {
    const el = storyRef.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    const top = el.offsetTop + (i / 5) * total + 6;
    if (lenisRef.current) lenisRef.current.scrollTo(top, { duration: 1.1 });
    else window.scrollTo({ top, behavior: 'smooth' });
  }, []);

  const use3D = webgl && !lite && wide && idle;


  return (
    <div className="relative min-h-screen bg-obsidian text-ivory selection:bg-champagne selection:text-obsidian">
      <a href="#landing-main" className="skip-link">
        Skip to main content
      </a>
      <AnimatePresence>{!booted && <Intro onDone={() => setBooted(true)} />}</AnimatePresence>

      {/* fixed 3D world */}
      {use3D ? (
        <Suspense fallback={<StaticSky />}>
          <LandingScene progress={progress} lite={lite} />
        </Suspense>
      ) : (
        <StaticSky />
      )}

      {/* nav */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled ? 'border-b border-white/[0.07] bg-obsidian/70 backdrop-blur-xl' : 'bg-transparent'
        }`}
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-5 py-4 sm:px-8">
          <button onClick={() => (lenisRef.current ? lenisRef.current.scrollTo(0) : window.scrollTo({ top: 0, behavior: 'smooth' }))} aria-label="ALTURA home" className="rounded-lg py-1">
            <Logo />
          </button>
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
            {NAV.map((n) => (
              <button
                key={n.id}
                onClick={() => scrollToId(n.id)}
                className="group relative text-[13px] tracking-wide text-stone transition hover:text-ivory"
              >
                {n.label}
                <span className="absolute -bottom-1 left-0 h-px w-0 bg-champagne transition-all duration-300 group-hover:w-full" />
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Link to="/app" className="group hidden items-center gap-2 rounded-full border border-champagne/50 bg-champagne/10 px-5 py-2.5 text-[13px] font-medium text-champagne transition hover:bg-champagne hover:text-obsidian sm:inline-flex">
              Launch demo
              <ArrowUpRight size={15} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <button
              className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-ivory lg:hidden"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="overflow-hidden border-t border-white/10 bg-obsidian/95 backdrop-blur-xl lg:hidden"
            >
              <nav className="flex flex-col px-5 py-4" aria-label="Mobile">
                {NAV.map((n) => (
                  <button key={n.id} onClick={() => scrollToId(n.id)} className="flex items-center justify-between border-b border-white/5 py-4 text-left text-lg">
                    {n.label}
                    <ArrowUpRight size={16} className="text-champagne" />
                  </button>
                ))}
                <Link to="/app" className="btn-gold mt-5" onClick={() => setMenuOpen(false)}>
                  Launch Interactive Demo <ArrowUpRight size={16} />
                </Link>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main id="landing-main" tabIndex={-1} className="relative z-10 outline-none">
        {/* ------------------------------ HERO ------------------------------ */}
        <section id="top" className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden px-5 pb-8 pt-28 sm:px-8 lg:px-12">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-obsidian/85 via-obsidian/30 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-obsidian to-transparent" />

          <div className="relative mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-center pt-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={booted ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.15, ease: EASE }}
              className="flex flex-wrap items-center gap-x-4 gap-y-2"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-stone backdrop-blur-md">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-champagne opacity-70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-champagne" />
                </span>
                Intelligent crisis recovery · Theme 04 Worst Day Ever
              </span>
              <span className="hidden font-mono text-[10px] uppercase tracking-[0.22em] text-stone/60 sm:inline">Chennai · Team INNOVNEXA</span>
            </motion.div>

            <h1 className="mt-7 max-w-6xl text-[clamp(2.7rem,8.6vw,8.4rem)] font-light leading-[0.92] tracking-[-0.035em] text-ivory">
              {[
                <>When everything</>,
                <em className="font-display italic text-champagne">falls apart,</em>,
                <>find another</>,
                <span className="relative inline-block">
                  way forward.
                  <svg className="absolute -bottom-2 left-0 h-3 w-full text-champagne/70 sm:-bottom-3" viewBox="0 0 400 12" preserveAspectRatio="none" aria-hidden="true">
                    <motion.path
                      d="M2 8 C 100 2, 300 2, 398 7"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      initial={{ pathLength: 0 } as any}
                      animate={(booted ? { pathLength: 1 } : {}) as any}
                      transition={{ duration: 1.4, delay: 1.05, ease: EASE }}
                    />
                  </svg>
                </span>,
              ].map((line, i) => (
                <span key={i} className="block overflow-hidden pb-[0.06em]">
                  <motion.span
                    className="block"
                    initial={{ y: '110%', rotate: 2 }}
                    animate={booted ? { y: '0%', rotate: 0 } : {}}
                    transition={{ duration: 1.15, delay: 0.12 + i * 0.1, ease: EASE }}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>

            <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={booted ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.9, delay: 0.62, ease: EASE }}
                className="max-w-xl"
              >
                <p className="text-base leading-relaxed text-ivory/75 sm:text-lg">
                  Intelligent recovery decisions for small businesses facing unexpected disruption. ALTURA reads the crisis, maps the dependencies, and finds the feasible way forward.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <Magnetic>
                    <Link to="/app" className="btn-gold group !px-8 !py-4">
                      Start Recovery
                      <ArrowUpRight size={17} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                  </Magnetic>
                  <Magnetic>
                    <button onClick={() => scrollToId('problem')} className="btn-ghost !px-8 !py-4">
                      Explore ALTURA
                      <ArrowDown size={16} />
                    </button>
                  </Magnetic>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={booted ? { opacity: 1 } : {}}
                transition={{ duration: 1, delay: 0.9 }}
                className="hidden max-w-[260px] border-l border-white/15 pl-5 lg:block"
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-stone/60">Live scenario</p>
                <p className="mt-2 text-sm leading-relaxed text-ivory/80">Kayal Kitchen, Chennai. Flood-hit. ₹1.8 lakh recovery budget, 3 feasible paths, 1 broken chain.</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {['Flood', 'Kitchen down', 'Budget ₹1.8L'].map((c) => (
                    <span key={c} className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] text-stone">
                      {c}
                    </span>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>

          <div className="relative mx-auto flex w-full max-w-[1400px] items-center justify-between pt-10 text-[11px] text-stone/70">
            <button onClick={() => jumpToScene(0)} className="group inline-flex items-center gap-2 font-mono uppercase tracking-[0.2em] transition hover:text-champagne" aria-label="Scroll to the story">
              <span className="grid h-8 w-8 place-items-center rounded-full border border-white/20 transition group-hover:border-champagne">
                <ArrowDown size={13} />
              </span>
              Scroll to follow the story
            </button>
            <span className="hidden font-mono uppercase tracking-[0.2em] sm:block">{use3D ? 'Interactive 3D · move your cursor' : 'Illustrative scenario · simulated data'}</span>
          </div>
        </section>

        {/* ------------------------------ STORY ------------------------------ */}
        <section id="story" ref={storyRef} className="relative z-10" style={{ height: '540vh' }} aria-label="ALTURA story">
          <div className="sticky top-0 flex h-[100svh] flex-col justify-end overflow-hidden">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-obsidian/50" />

            {/* scene caption */}
            <div className="relative mx-auto flex w-full max-w-[1400px] items-end justify-between gap-6 px-5 pb-10 sm:px-8 sm:pb-14 lg:px-12">
              <AnimatePresence mode="wait">
                <motion.div
                  key={scene}
                  initial={{ opacity: 0, y: 26, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -18, filter: 'blur(6px)' }}
                  transition={{ duration: 0.55, ease: EASE }}
                  className="glass-border glass w-full max-w-lg rounded-2xl p-6 sm:p-8"
                >
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em]">
                    <span className="text-champagne">{SCENES[scene].tag}</span>
                    <span className="text-stone/60">
                      Scene {SCENES[scene].n} / 05
                    </span>
                  </div>
                  <h2 className={`mt-4 text-balance font-light leading-[1.05] tracking-tight text-ivory ${scene === 4 ? 'font-display text-3xl italic sm:text-[40px]' : 'text-3xl sm:text-[40px]'}`}>
                    {SCENES[scene].title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-stone sm:text-[15px]">{SCENES[scene].text}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {SCENES[scene].chips.map((chip, i) => (
                      <motion.span
                        key={chip}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 + i * 0.08, duration: 0.5 }}
                        className={`rounded-full border px-3 py-1.5 text-[11px] ${
                          scene === 1
                            ? 'border-coral/40 bg-coral/10 text-coral'
                            : scene === 4
                              ? i === 1
                                ? 'border-coral/40 bg-coral/10 text-coral'
                                : 'border-champagne/35 bg-champagne/10 text-champagne'
                              : 'border-white/15 bg-white/[0.04] text-ivory/80'
                        }`}
                      >
                        {chip}
                      </motion.span>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* progress rail */}
              <div className="hidden flex-col gap-3 lg:flex" aria-label="Story scenes">
                {SCENES.map((s, i) => (
                  <button
                    key={s.n}
                    onClick={() => jumpToScene(i)}
                    className={`group flex items-center justify-end gap-3 text-right font-mono text-[10px] uppercase tracking-[0.2em] transition ${
                      i === scene ? 'text-champagne' : 'text-stone/50 hover:text-ivory'
                    }`}
                    aria-current={i === scene}
                  >
                    <span className="hidden xl:inline">{s.tag}</span>
                    <span className={`block h-px transition-all duration-500 ${i === scene ? 'w-10 bg-champagne' : 'w-4 bg-white/25 group-hover:w-7'}`} />
                    <span>{s.n}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* bottom progress line */}
            <div className="relative h-[3px] w-full bg-white/[0.06]">
              <div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-champagne via-champagne to-sage transition-[width] duration-150"
                style={{ width: `${Math.max(2, (inStory ? progress.current : 0) * 100)}%` }}
              />
            </div>
          </div>
        </section>

        <TickerBand />
        <Problem />
        <HowItWorks />
        <div id="engine">
          <EnginePreview />
        </div>
        <Differentiators />
        <Impact />
        <Roadmap />
        <SiteFooter />
      </main>
    </div>
  );
}
