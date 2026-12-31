import type { ReactNode } from 'react';
import type { Status } from '../../lib/engine';
import { STATUS_LABEL } from '../../lib/engine';
import { translate } from '../../lib/i18n';
import { useAppStore } from '../../store/AppStore';

export const statusStyles: Record<Status, { pill: string; pillDark: string; dot: string; hex: string; soft: string }> = {
  feasible: {
    pill: 'border-[#6F8F5E]/45 bg-[#9BC58A]/20 text-[#38512E]',
    pillDark: 'border-sage/45 bg-sage/15 text-sage',
    dot: 'bg-[#5F8A54]',
    hex: '#6F8F5E',
    soft: 'bg-[#E5EBDD]',
  },
  tight: {
    pill: 'border-[#E5A044]/50 bg-[#E5A044]/15 text-[#7C5210]',
    pillDark: 'border-[#E5A044]/50 bg-[#E5A044]/15 text-[#F0BC6A]',
    dot: 'bg-[#D9952F]',
    hex: '#E5A044',
    soft: 'bg-[#F4E8D2]',
  },
  infeasible: {
    pill: 'border-coral/45 bg-coral/10 text-[#A2382E]',
    pillDark: 'border-coral/50 bg-coral/15 text-[#F09A8A]',
    dot: 'bg-coral',
    hex: '#D76A58',
    soft: 'bg-[#F3DFDA]',
  },
};

export function StatusPill({ status, dark = false, size = 'sm' }: { status: Status; dark?: boolean; size?: 'sm' | 'xs' }) {
  const s = statusStyles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border font-medium ${dark ? s.pillDark : s.pill} ${
        size === 'xs' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {STATUS_LABEL[status]}
    </span>
  );
}

export function PageHeader({
  eyebrow,
  title,
  desc,
  right,
}: {
  eyebrow: string;
  title: string;
  desc?: string;
  right?: ReactNode;
}) {
  const { lang } = useAppStore();
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 border-b border-ink/10 pb-6 sm:mb-8 lg:flex-row lg:items-end">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-copper">{translate(lang, eyebrow)}</p>
        <h1 className="mt-2.5 text-balance text-3xl font-medium leading-[1.05] tracking-tight text-ink sm:text-[42px]">{translate(lang, title)}</h1>
        {desc && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink/65">{translate(lang, desc)}</p>}
      </div>
      {right && <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">{right}</div>}
    </div>
  );
}

export function Panel({
  children,
  className = '',
  dark = false,
}: {
  children: ReactNode;
  className?: string;
  dark?: boolean;
}) {
  return (
    <section
      className={`relative rounded-2xl ${
        dark ? 'border border-white/10 bg-forest text-ivory' : 'border border-ink/10 bg-[#FAF8F2]/85 text-ink backdrop-blur-sm'
      } ${className}`}
    >
      {children}
    </section>
  );
}

export function PanelHead({
  title,
  eyebrow,
  action,
  dark = false,
}: {
  title: string;
  eyebrow?: string;
  action?: ReactNode;
  dark?: boolean;
}) {
  const { lang } = useAppStore();
  return (
    <div className={`flex items-start justify-between gap-3 border-b px-5 py-4 ${dark ? 'border-white/10' : 'border-ink/[0.08]'}`}>
      <div>
        {eyebrow && <p className={`font-mono text-[10px] uppercase tracking-[0.2em] ${dark ? 'text-champagne/80' : 'text-copper'}`}>{eyebrow}</p>}
        <h2 className={`text-[15px] font-semibold tracking-tight ${eyebrow ? 'mt-1' : ''} ${dark ? 'text-ivory' : 'text-ink'}`}>{translate(lang, title)}</h2>
      </div>
      {action}
    </div>
  );
}

export function Metric({
  label,
  value,
  sub,
  tone = 'default',
  icon,
  dark = false,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  tone?: 'default' | 'good' | 'warn' | 'bad' | 'gold';
  icon?: ReactNode;
  dark?: boolean;
}) {
  const toneText =
    tone === 'good'
      ? dark
        ? 'text-sage'
        : 'text-[#3F5A34]'
      : tone === 'warn'
        ? dark
          ? 'text-[#F0BC6A]'
          : 'text-[#8A5A12]'
        : tone === 'bad'
          ? dark
            ? 'text-[#F09A8A]'
            : 'text-[#A2382E]'
          : tone === 'gold'
            ? dark
              ? 'text-champagne'
              : 'text-[#7A5F2A]'
            : dark
              ? 'text-ivory'
              : 'text-ink';
  return (
    <div className={`flex flex-col justify-between rounded-xl border p-4 sm:p-5 ${dark ? 'border-white/10 bg-white/[0.04]' : 'border-ink/10 bg-[#FAF8F2]/85'}`}>
      <div className="flex items-start justify-between gap-2">
        <p className={`font-mono text-[10px] uppercase tracking-[0.16em] ${dark ? 'text-ivory/50' : 'text-ink/50'}`}>{label}</p>
        {icon && <span className={`${toneText} opacity-80`}>{icon}</span>}
      </div>
      <p className={`mt-3 text-[22px] font-semibold leading-tight tracking-tight sm:text-[26px] ${toneText}`}>{value}</p>
      {sub && <p className={`mt-1.5 text-xs leading-relaxed ${dark ? 'text-ivory/55' : 'text-ink/55'}`}>{sub}</p>}
    </div>
  );
}

export const dashBtn = {
  primary:
    'inline-flex items-center justify-center gap-2 rounded-full bg-forest px-4 py-2.5 text-[13px] font-medium text-ivory transition hover:bg-[#243B2D] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50',
  gold: 'inline-flex items-center justify-center gap-2 rounded-full bg-champagne px-5 py-3 text-sm font-semibold text-obsidian transition hover:bg-[#D8C08C] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50',
  ghost:
    'inline-flex items-center justify-center gap-2 rounded-full border border-ink/15 bg-white/40 px-4 py-2.5 text-[13px] font-medium text-ink transition hover:border-ink/30 hover:bg-white/70 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50',
  danger:
    'inline-flex items-center justify-center gap-2 rounded-full border border-coral/40 bg-coral/10 px-4 py-2.5 text-[13px] font-medium text-[#A2382E] transition hover:bg-coral/20 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50',
};

export const inputCls =
  'w-full rounded-lg border border-ink/15 bg-white/70 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink/35 outline-none transition focus:border-copper focus:ring-2 focus:ring-champagne/40';

export const labelCls = 'mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-ink/60';

export const ALERTS_BASE = [
  { title: 'Kitchen equipment unavailable', detail: 'Industrial oven and range damaged by flood water.', time: 'Day 1 · 06:40', severity: 'critical' as const },
  { title: 'Original premises inaccessible', detail: 'Electrical safety check pending. Dine-in is closed.', time: 'Day 1 · 07:15', severity: 'critical' as const },
  { title: 'Supplier disruption', detail: 'Regular wholesaler is cut off. Standby supplier is available.', time: 'Day 1 · 08:05', severity: 'warning' as const },
  { title: 'Recovery budget constraint', detail: 'Full repair estimate exceeds available funds.', time: 'Day 2 · 10:30', severity: 'warning' as const },
];

export function ChartTip({ active, payload, label, prefix = '' }: any) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-lg border border-white/10 bg-[#171915] px-3 py-2 text-xs text-ivory shadow-xl">
      {label !== undefined && <p className="mb-1 font-medium text-ivory/90">{label}</p>}
      {payload.map((p: any, i: number) => (
        <p key={i} className="flex items-center gap-2 text-ivory/70">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color || p.fill || '#C8AE78' }} />
          {p.name}: <span className="font-medium text-ivory">{prefix}{typeof p.value === 'number' ? p.value.toLocaleString('en-IN') : p.value}</span>
        </p>
      ))}
    </div>
  );
}

export function DashNote({ children }: { children?: ReactNode }) {
  return (
    <p className="mt-6 text-xs leading-relaxed text-ink/50">
      {children ?? 'All figures are illustrative sample estimates for a simulated restaurant crisis. AI reads; rules decide. Final decisions stay with owners and professionals.'}
    </p>
  );
}
