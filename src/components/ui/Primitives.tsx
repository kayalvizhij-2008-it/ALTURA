import { motion, useInView, useMotionValue, useSpring, AnimatePresence } from 'framer-motion';
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { ArrowUpRight, Check, Info, TriangleAlert, X } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';

/* ------------------------------ logo ------------------------------ */

export function Logo({ tone = 'light', compact = false }: { tone?: 'light' | 'dark'; compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`grid h-8 w-8 place-items-center rounded-[10px] border ${
          tone === 'light' ? 'border-champagne/40 bg-champagne/10' : 'border-forest/20 bg-forest'
        }`}
      >
        <svg viewBox="0 0 32 32" className="h-4.5 w-4.5" width="18" height="18" aria-hidden="true">
          <path d="M16 4 27 28h-5.6L19.3 23h-6.6L10.6 28H5L16 4Zm0 9.4L14.1 18h3.8L16 13.4Z" fill={tone === 'light' ? '#C8AE78' : '#C8AE78'} />
        </svg>
      </span>
      {!compact && (
        <span className={`text-[15px] font-semibold tracking-[0.22em] ${tone === 'light' ? 'text-ivory' : 'text-ivory'}`}>
          ALTURA
        </span>
      )}
    </span>
  );
}

/* ---------------------------- magnetic ----------------------------- */

export function Magnetic({ children, strength = 0.22, className = '' }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 });

  const move = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const leave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div ref={ref} onMouseMove={move} onMouseLeave={leave} style={{ x: sx, y: sy }} className={`inline-block ${className}`}>
      {children}
    </motion.div>
  );
}

/* ----------------------------- reveal ------------------------------ */

export function Reveal({
  children,
  delay = 0,
  y = 28,
  className = '',
  once = true,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  once?: boolean;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: '-80px' }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Splits text into words and reveals them with a stagger. */
export function KineticText({ text, className = '', delay = 0 }: { text: string; className?: string; delay?: number }) {
  const words = text.split(' ');
  return (
    <span className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <motion.span
            className="inline-block"
            aria-hidden="true"
            initial={{ y: '110%', rotate: 4 }}
            whileInView={{ y: '0%', rotate: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.95, delay: delay + i * 0.05, ease: [0.16, 1, 0.3, 1] }}
          >
            {w}
            {i < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/* ----------------------------- counter ----------------------------- */

export function Counter({ to, prefix = '', suffix = '', duration = 1600 }: { to: number; prefix?: string; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 4);
      setVal(Math.round(to * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, duration]);

  return (
    <span ref={ref}>
      {prefix}
      {val.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}

/* ------------------------------ marquee ---------------------------- */

export function Marquee({ items, className = '' }: { items: string[]; className?: string }) {
  const row = [...items, ...items];
  return (
    <div className={`mask-fade-x flex w-full overflow-hidden ${className}`} aria-hidden="true">
      <div className="animate-marquee flex w-max shrink-0 items-center">
        {row.map((it, i) => (
          <span key={i} className="flex items-center gap-6 pr-6 font-display text-2xl italic text-ivory/80 sm:text-4xl">
            {it}
            <span className="inline-block h-2 w-2 rotate-45 bg-champagne" />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------ cursor ----------------------------- */

export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;
    setEnabled(true);
    let rx = window.innerWidth / 2;
    let ry = window.innerHeight / 2;
    let tx = rx;
    let ty = ry;
    let raf = 0;

    const move = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (dot.current) dot.current.style.transform = `translate3d(${tx}px, ${ty}px, 0) translate(-50%, -50%)`;
      const el = e.target as HTMLElement | null;
      setActive(!!el?.closest('a, button, [role="button"], [data-cursor]'));
    };
    const loop = () => {
      rx += (tx - rx) * 0.14;
      ry += (ty - ry) * 0.14;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener('pointermove', move, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener('pointermove', move);
      cancelAnimationFrame(raf);
    };
  }, []);

  if (!enabled) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-[95] hidden lg:block" aria-hidden="true">
      <div ref={dot} className="absolute left-0 top-0 h-1.5 w-1.5 rounded-full bg-champagne" />
      <div
        ref={ring}
        className={`absolute left-0 top-0 rounded-full border transition-all duration-300 ${
          active ? 'h-12 w-12 border-champagne bg-champagne/10' : 'h-8 w-8 border-ivory/40'
        }`}
      />
    </div>
  );
}

/* ----------------------------- tilt card --------------------------- */

export function TiltCard({ children, className = '', glare = true }: { children: ReactNode; className?: string; glare?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<CSSProperties>({});
  const [glow, setGlow] = useState({ x: 50, y: 50, on: false });

  const move = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    setStyle({
      transform: `perspective(1100px) rotateX(${(0.5 - py) * 9}deg) rotateY(${(px - 0.5) * 11}deg) translateZ(0)`,
    });
    setGlow({ x: px * 100, y: py * 100, on: true });
  };
  const leave = () => {
    setStyle({ transform: 'perspective(1100px) rotateX(0deg) rotateY(0deg)', transition: 'transform 0.7s cubic-bezier(0.16,1,0.3,1)' });
    setGlow((g) => ({ ...g, on: false }));
  };

  return (
    <div
      ref={ref}
      onMouseMove={move}
      onMouseLeave={leave}
      style={{ ...style, transition: style.transition ?? 'transform 0.18s ease-out', transformStyle: 'preserve-3d' }}
      className={`group relative ${className}`}
    >
      {children}
      {glare && (
        <div
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `radial-gradient(420px circle at ${glow.x}% ${glow.y}%, rgba(200,174,120,0.16), transparent 45%)`,
          }}
        />
      )}
    </div>
  );
}

/* ------------------------------ toaster ---------------------------- */

export function Toaster() {
  const { toasts, dismissToast } = useAppStore();
  const icons = {
    gold: <Info size={16} />,
    sage: <Check size={16} />,
    coral: <TriangleAlert size={16} />,
  };
  const colors = {
    gold: 'border-champagne/50 text-champagne',
    sage: 'border-sage/50 text-sage',
    coral: 'border-coral/60 text-coral',
  };
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[120] flex w-[min(360px,calc(100vw-2.5rem))] flex-col gap-2.5" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, x: 40, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.96 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto flex items-start gap-3 rounded-xl border border-ink/10 bg-[#171915]/95 p-3.5 text-ivory shadow-2xl backdrop-blur-xl"
          >
            <span className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border ${colors[t.tone]}`}>{icons[t.tone]}</span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium leading-snug">{t.title}</p>
              {t.message && <p className="mt-0.5 text-xs leading-relaxed text-ivory/65">{t.message}</p>}
            </div>
            <button onClick={() => dismissToast(t.id)} className="rounded-md p-1 text-ivory/50 transition hover:bg-white/10 hover:text-ivory" aria-label="Dismiss notification">
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/* --------------------------- small helpers ------------------------- */

export function ArrowBadge({ className = '' }: { className?: string }) {
  return (
    <span className={`grid h-9 w-9 place-items-center rounded-full border border-current/30 ${className}`}>
      <ArrowUpRight size={16} />
    </span>
  );
}

export function SimBadge({ dark = false }: { dark?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] ${
        dark ? 'border-forest/20 bg-forest/5 text-forest' : 'border-champagne/30 bg-champagne/10 text-champagne'
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      Simulated data
    </span>
  );
}
