import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowLeft,
  ArrowRightLeft,
  Bell,
  FileText,
  LayoutDashboard,
  Menu,
  Network,
  Repeat2,
  ScanLine,
  Settings,
  ShieldCheck,
  Tags,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { DEMO_STEPS, STRESS_EVENTS } from '../../lib/data';
import { translate } from '../../lib/i18n';
import { Logo } from '../ui/Primitives';
import { ALERTS_BASE } from './ui';

const DashboardBackdrop = lazy(() => import('../three/DashboardBackdrop'));

const ICONS: Record<string, typeof LayoutDashboard> = {
  Overview: LayoutDashboard,
  'Crisis Scanner': ScanLine,
  'Dependency Mapper': Network,
  'Recovery Strategies': Activity,
  'Survival Budget': Wallet,
  'Resource Substitution': Repeat2,
  'Stress Tester': Zap,
  'Scenario Compare': ArrowRightLeft,
  'Cost Catalogue': Tags,
  Reports: FileText,
  Settings: Settings,
};

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { scan, top, activeEvents, lang } = useAppStore();
  const t = (s: string) => translate(lang, s);
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-5">
        <Link to="/" aria-label="ALTURA landing page" onClick={onNavigate}>
          <Logo />
        </Link>
        <span className="rounded-full border border-champagne/30 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-champagne">Demo</span>
      </div>

      <div className="border-b border-white/10 px-5 py-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/45">{lang === 'ta' ? 'செயலில் உள்ள வணிகம்' : 'Active business'}</p>
        <p className="mt-1.5 truncate text-[15px] font-medium text-ivory">{scan.businessName}</p>
        <p className="mt-0.5 truncate text-xs text-ivory/55">
          {scan.businessType} · {scan.city}
        </p>
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-coral/40 bg-coral/10 px-2.5 py-1 text-[10px] font-medium text-[#F09A8A]">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-coral opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-coral" />
          </span>
          {scan.crisisType} crisis · active
        </span>
      </div>

      <nav className="no-scrollbar flex-1 overflow-y-auto px-3 py-4" aria-label="Dashboard">
        <p className="px-2 pb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/35">{t('Command centre')}</p>
        <ul className="space-y-0.5">
          {DEMO_STEPS.map((s) => {
            const Icon = ICONS[s.title] ?? LayoutDashboard;
            return (
              <li key={s.path}>
                <NavLink
                  to={s.path}
                  end={s.path === '/app'}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] transition ${
                      isActive ? 'bg-champagne/[0.14] font-medium text-champagne' : 'text-ivory/65 hover:bg-white/[0.05] hover:text-ivory'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && <span className="absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-full bg-champagne" />}
                      <Icon size={16} strokeWidth={1.7} className={isActive ? 'text-champagne' : 'text-ivory/45 group-hover:text-ivory/80'} aria-hidden="true" />
                      <span className="flex-1">{t(s.title)}</span>
                      {s.title === 'Stress Tester' && activeEvents.length > 0 && (
                        <span className="rounded-full bg-coral/20 px-1.5 py-0.5 font-mono text-[9px] text-[#F09A8A]">{activeEvents.length}</span>
                      )}
                      {s.title === 'Dependency Mapper' && <span className="font-mono text-[9px] uppercase tracking-wider text-ivory/30">MVP</span>}
                    </>
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="shrink-0 space-y-3 border-t border-white/10 p-4">
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
          <div className="flex items-center gap-2 text-[11px] font-medium text-sage">
            <ShieldCheck size={14} aria-hidden="true" />
            {t('Rules engine active')}
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-ivory/50">
            {top ? `Top plan: ${top.strategy.short} · fit ${top.score}` : 'No feasible plan under current constraints.'}
          </p>
        </div>
        <Link to="/" onClick={onNavigate} className="flex items-center gap-2 px-1 text-[11px] text-ivory/50 transition hover:text-champagne">
          <ArrowLeft size={13} aria-hidden="true" /> {t('Back to the story')}
        </Link>
      </div>
    </div>
  );
}

export default function DashboardLayout() {
  const { scan, lite, activeEvents, budget, lang } = useAppStore();
  const [drawer, setDrawer] = useState(false);
  const [bell, setBell] = useState(false);
  const [wide, setWide] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setWide(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    setDrawer(false);
    setBell(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawer(false);
        setBell(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const alerts = [
    ...activeEvents.map((key) => {
      const def = STRESS_EVENTS.find((e) => e.key === key)!;
      return { title: `Stress event active: ${def.title}`, detail: def.subtitle, time: 'Just now', severity: 'critical' as const };
    }),
    ...ALERTS_BASE,
  ];

  return (
    <div className="dash-light relative min-h-screen bg-parchment text-ink">
      <a href="#main-content" className="skip-link">
        {lang === 'ta' ? 'முக்கிய உள்ளடக்கத்திற்குச் செல்' : 'Skip to main content'}
      </a>
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(200,174,120,0.22),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(53,75,57,0.16),transparent_50%)]" />
      {!lite && wide && (
        <Suspense fallback={null}>
          <DashboardBackdrop />
        </Suspense>
      )}

      {/* desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[252px] bg-forest lg:block">
        <SidebarContent />
      </aside>

      {/* mobile drawer */}
      <AnimatePresence>
        {drawer && (
          <>
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-obsidian/60 backdrop-blur-sm lg:hidden"
              onClick={() => setDrawer(false)}
              aria-label="Close navigation"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-y-0 left-0 z-50 w-[280px] max-w-[82vw] bg-forest lg:hidden"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
            >
              <button
                onClick={() => setDrawer(false)}
                className="absolute right-3 top-4 z-10 grid h-9 w-9 place-items-center rounded-full border border-white/15 text-ivory"
                aria-label="Close navigation"
              >
                <X size={16} />
              </button>
              <SidebarContent onNavigate={() => setDrawer(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="relative z-10 lg:pl-[252px]">
        {/* top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-ink/10 bg-parchment/85 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setDrawer(true)}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-ink/15 text-ink lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={18} />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium leading-tight text-ink">{scan.businessName}</p>
              <p className="truncate font-mono text-[10px] uppercase tracking-[0.16em] text-ink/50">Command centre · {scan.city}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden items-center gap-2 rounded-full border border-ink/10 bg-white/50 px-3 py-1.5 text-xs text-ink/70 md:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-copper" />
              {scan.crisisType} crisis · active
            </span>
            <span className="hidden items-center gap-2 rounded-full border border-ink/10 bg-white/50 px-3 py-1.5 font-mono text-[11px] text-ink/70 xl:inline-flex">
              Funds: ₹{budget.toLocaleString('en-IN')}
            </span>

            <div className="relative">
              <button
                onClick={() => setBell((v) => !v)}
                className="relative grid h-10 w-10 place-items-center rounded-full border border-ink/12 bg-white/50 text-ink transition hover:bg-white"
                aria-label={`Notifications (${alerts.length})`}
                aria-expanded={bell}
                aria-haspopup="true"
              >
                <Bell size={16} />
                <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-coral px-1 font-mono text-[9px] font-semibold text-white">
                  {alerts.length}
                </span>
              </button>
              <AnimatePresence>
                {bell && (
                  <>
                    <button className="fixed inset-0 z-30 cursor-default" onClick={() => setBell(false)} aria-label="Close notifications" tabIndex={-1} />
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.97 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute right-0 z-40 mt-2 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-ink/10 bg-[#FAF8F2] shadow-2xl"
                    >
                      <div className="flex items-center justify-between border-b border-ink/10 px-4 py-3">
                        <p className="text-sm font-semibold">Alerts</p>
                        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink/45">Live · simulated</span>
                      </div>
                      <ul className="max-h-[360px] overflow-y-auto">
                        {alerts.map((a, i) => (
                          <li key={i} className="flex gap-3 border-b border-ink/[0.06] px-4 py-3 last:border-0">
                            <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${a.severity === 'critical' ? 'bg-coral' : 'bg-[#E5A044]'}`} />
                            <div>
                              <p className="text-[13px] font-medium leading-snug">{a.title}</p>
                              <p className="mt-0.5 text-xs leading-relaxed text-ink/55">{a.detail}</p>
                              <p className="mt-1 font-mono text-[10px] text-ink/40">{a.time}</p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            <div className="flex items-center gap-2.5 rounded-full border border-ink/10 bg-white/50 py-1.5 pl-1.5 pr-3.5">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-forest text-[11px] font-semibold text-champagne">KJ</span>
              <div className="hidden leading-tight sm:block">
                <p className="text-xs font-medium">Kayalvizhi J</p>
                <p className="text-[10px] text-ink/50">Owner · demo profile</p>
              </div>
            </div>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="mx-auto max-w-[1500px] px-4 py-6 outline-none sm:px-6 sm:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
