import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  BASELINE_BUDGET,
  NO_EVENTS,
  defaultSubs,
  type Events,
  type StressEventKey,
  type StrategyId,
} from '../lib/data';
import { evaluateAll, topStrategy, type StrategyEval, type Subs } from '../lib/engine';

export type ScanData = {
  businessName: string;
  businessType: string;
  city: string;
  incident: string;
  crisisType: string;
  premises: string;
  damagedEquipment: string;
  lostResources: string;
  affectedOps: string;
  availableFunds: string;
  files: string[];
};

export type Toast = {
  id: number;
  title: string;
  message?: string;
  tone: 'gold' | 'sage' | 'coral';
};

export const INITIAL_SCAN: ScanData = {
  businessName: 'Kayal Kitchen',
  businessType: 'Restaurant & café',
  city: 'Chennai',
  incident:
    'Overnight flooding on 14 December. Water entered the kitchen and dining area. The main oven, range and refrigerator are damaged. The premises is closed until the electrical safety check is complete.',
  crisisType: 'Flood',
  premises: '12, Anna Nagar Main Road, Chennai — ground floor',
  damagedEquipment: 'Industrial oven, two-burner range, refrigerator, POS terminal',
  lostResources: 'Stock worth ₹32,000: 60 kg produce, dairy, dry goods and packaging material',
  affectedOps: 'Kitchen operations, dine-in service, online orders, delivery',
  availableFunds: String(BASELINE_BUDGET),
  files: ['kitchen_flood_01.jpg', 'oven_nameplate.jpg', 'stock_loss_list.pdf', 'electrician_estimate.jpg'],
};

type AppState = {
  budget: number;
  setBudget: (v: number) => void;
  resetBudget: () => void;
  events: Events;
  toggleEvent: (key: StressEventKey) => void;
  clearEvents: () => void;
  subs: Subs;
  setSub: (group: 'S2' | 'S3', altId: string) => void;
  selectedStrategy: StrategyId | null;
  setSelectedStrategy: (id: StrategyId | null) => void;
  austerity: boolean;
  setAusterity: (v: boolean) => void;
  lite: boolean;
  setLite: (v: boolean) => void;
  scan: ScanData;
  updateScan: (patch: Partial<ScanData>) => void;
  resetScan: () => void;
  toasts: Toast[];
  toast: (title: string, message?: string, tone?: Toast['tone']) => void;
  dismissToast: (id: number) => void;
  evals: StrategyEval[];
  top: StrategyEval | undefined;
  activeEvents: StressEventKey[];
  alarm: number;
  triggerAlarm: () => void;
  resetDemo: () => void;
};

const Ctx = createContext<AppState | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [budget, setBudgetState] = useState(BASELINE_BUDGET);
  const [events, setEvents] = useState<Events>({ ...NO_EVENTS });
  const [subs, setSubs] = useState<Subs>({ ...defaultSubs });
  const [selectedStrategy, setSelectedStrategy] = useState<StrategyId | null>(null);
  const [austerity, setAusterity] = useState(false);
  const [lite, setLite] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [scan, setScan] = useState<ScanData>({ ...INITIAL_SCAN });
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [alarm, setAlarm] = useState(0);
  const triggerAlarm = useCallback(() => setAlarm((a) => a + 1), []);
  const toastId = useRef(1);

  const dismissToast = useCallback((id: number) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const toast = useCallback(
    (title: string, message?: string, tone: Toast['tone'] = 'gold') => {
      const id = toastId.current++;
      setToasts((t) => [...t.slice(-3), { id, title, message, tone }]);
      window.setTimeout(() => dismissToast(id), 4800);
    },
    [dismissToast],
  );

  const setBudget = useCallback((v: number) => setBudgetState(Math.max(0, Math.min(500_000, Math.round(v / 1000) * 1000))), []);
  const resetBudget = useCallback(() => setBudgetState(BASELINE_BUDGET), []);

  const toggleEvent = useCallback((key: StressEventKey) => {
    setEvents((e) => {
      const next = { ...e, [key]: !e[key] };
      if (key === 'partnerDown') {
        setSubs((s) => (s.S2 === 'borrow_oven' && next.partnerDown ? { ...s, S2: 'rent_oven' } : s));
      }
      return next;
    });
  }, []);

  const clearEvents = useCallback(() => setEvents({ ...NO_EVENTS }), []);

  const setSub = useCallback((group: 'S2' | 'S3', altId: string) => {
    setSubs((s) => ({ ...s, [group]: altId }));
  }, []);

  const updateScan = useCallback((patch: Partial<ScanData>) => setScan((s) => ({ ...s, ...patch })), []);
  const resetScan = useCallback(() => setScan({ ...INITIAL_SCAN }), []);

  const resetDemo = useCallback(() => {
    setBudgetState(BASELINE_BUDGET);
    setEvents({ ...NO_EVENTS });
    setSubs({ ...defaultSubs });
    setSelectedStrategy(null);
    setAusterity(false);
    setScan({ ...INITIAL_SCAN });
  }, []);

  const evals = useMemo(() => evaluateAll(budget, events, subs), [budget, events, subs]);
  const top = useMemo(() => topStrategy(evals), [evals]);
  const activeEvents = useMemo(
    () => (Object.keys(events) as StressEventKey[]).filter((k) => events[k]),
    [events],
  );

  const value: AppState = {
    budget,
    setBudget,
    resetBudget,
    events,
    toggleEvent,
    clearEvents,
    subs,
    setSub,
    selectedStrategy,
    setSelectedStrategy,
    austerity,
    setAusterity,
    lite,
    setLite,
    scan,
    updateScan,
    resetScan,
    toasts,
    toast,
    dismissToast,
    evals,
    top,
    activeEvents,
    alarm,
    triggerAlarm,
    resetDemo,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppStore(): AppState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAppStore must be used inside AppStoreProvider');
  return ctx;
}
