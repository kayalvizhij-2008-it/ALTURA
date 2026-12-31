import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  BASELINE_BUDGET,
  NO_EVENTS,
  defaultSubs,
  type Events,
  type StressEventKey,
  type StrategyId,
} from '../lib/data';
import { evaluateAll, topStrategy, type CostOverrides, type StrategyEval, type Subs } from '../lib/engine';
import type { Lang } from '../lib/i18n';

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

export type ScenarioState = {
  budget: number;
  events: Events;
  subs: Subs;
  costOverrides: CostOverrides;
  austerity: boolean;
};

export type ScenarioSnapshot = {
  id: string;
  name: string;
  savedAt: string;
  state: ScenarioState;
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

const STORAGE_KEY = 'altura:state:v1';
const MAX_OVERRIDE = 500_000;

type Persisted = {
  budget: number;
  events: Events;
  subs: Subs;
  selectedStrategy: StrategyId | null;
  austerity: boolean;
  lite: boolean;
  scan: ScanData;
  costOverrides: CostOverrides;
  snapshots: ScenarioSnapshot[];
  lang: Lang;
};

function loadPersisted(): Partial<Persisted> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const data = JSON.parse(raw) as Partial<Persisted>;
    return data && typeof data === 'object' ? data : {};
  } catch {
    return {};
  }
}

function readEvents(v: unknown, fallback: Events): Events {
  if (!v || typeof v !== 'object') return fallback;
  const src = v as Record<string, unknown>;
  return {
    partnerDown: !!src.partnerDown,
    supplierDown: !!src.supplierDown,
    tempLocationDown: !!src.tempLocationDown,
    transportDown: !!src.transportDown,
    equipmentFail: !!src.equipmentFail,
  };
}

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
  costOverrides: CostOverrides;
  setCostOverride: (key: string, value: number | null) => void;
  resetCostOverrides: () => void;
  snapshots: ScenarioSnapshot[];
  saveSnapshot: (name: string) => ScenarioSnapshot;
  deleteSnapshot: (id: string) => void;
  currentScenario: () => ScenarioState;
  applyScenario: (state: Partial<ScenarioState> & { scan?: Partial<ScanData> }) => void;
  lang: Lang;
  setLang: (lang: Lang) => void;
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
  const [saved] = useState(loadPersisted);

  const [budget, setBudgetState] = useState(() =>
    typeof saved.budget === 'number' && Number.isFinite(saved.budget) ? Math.max(0, Math.min(MAX_OVERRIDE, saved.budget)) : BASELINE_BUDGET,
  );
  const [events, setEvents] = useState<Events>(() => readEvents(saved.events, { ...NO_EVENTS }));
  const [subs, setSubs] = useState<Subs>(() => ({ ...defaultSubs, ...(saved.subs ?? {}) }));
  const [selectedStrategy, setSelectedStrategy] = useState<StrategyId | null>(saved.selectedStrategy ?? null);
  const [austerity, setAusterity] = useState(!!saved.austerity);
  const [lite, setLite] = useState(() => {
    if (typeof saved.lite === 'boolean') return saved.lite;
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [scan, setScan] = useState<ScanData>(() => ({ ...INITIAL_SCAN, ...(saved.scan ?? {}) }));
  const [costOverrides, setCostOverrides] = useState<CostOverrides>(() => {
    const out: CostOverrides = {};
    if (saved.costOverrides && typeof saved.costOverrides === 'object') {
      Object.entries(saved.costOverrides).forEach(([k, v]) => {
        if (typeof v === 'number' && Number.isFinite(v) && v >= 0) out[k] = Math.min(MAX_OVERRIDE, v);
      });
    }
    return out;
  });
  const [snapshots, setSnapshots] = useState<ScenarioSnapshot[]>(() =>
    Array.isArray(saved.snapshots)
      ? saved.snapshots.filter((s) => s && typeof s.id === 'string' && s.state).slice(0, 8)
      : [],
  );
  const [lang, setLangState] = useState<Lang>(saved.lang === 'ta' ? 'ta' : 'en');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [alarm, setAlarm] = useState(0);
  const triggerAlarm = useCallback(() => setAlarm((a) => a + 1), []);
  const toastId = useRef(1);

  // Save dashboard state in the browser so a refresh keeps the demo flow.
  useEffect(() => {
    const data: Persisted = { budget, events, subs, selectedStrategy, austerity, lite, scan, costOverrides, snapshots, lang };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage can be full or blocked; the app still works in memory.
    }
  }, [budget, events, subs, selectedStrategy, austerity, lite, scan, costOverrides, snapshots, lang]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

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

  const setBudget = useCallback((v: number) => setBudgetState(Math.max(0, Math.min(MAX_OVERRIDE, Math.round(v / 1000) * 1000))), []);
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

  const setCostOverride = useCallback((key: string, value: number | null) => {
    setCostOverrides((o) => {
      const next = { ...o };
      if (value === null) delete next[key];
      else next[key] = Math.max(0, Math.min(MAX_OVERRIDE, Math.round(value)));
      return next;
    });
  }, []);
  const resetCostOverrides = useCallback(() => setCostOverrides({}), []);

  const currentScenario = useCallback(
    (): ScenarioState => ({ budget, events: { ...events }, subs: { ...subs }, costOverrides: { ...costOverrides }, austerity }),
    [budget, events, subs, costOverrides, austerity],
  );

  const saveSnapshot = useCallback(
    (name: string) => {
      const snap: ScenarioSnapshot = {
        id: `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
        name: name.trim() || 'Saved scenario',
        savedAt: new Date().toISOString(),
        state: currentScenario(),
      };
      setSnapshots((list) => [snap, ...list].slice(0, 8));
      return snap;
    },
    [currentScenario],
  );

  const deleteSnapshot = useCallback((id: string) => setSnapshots((list) => list.filter((s) => s.id !== id)), []);

  const applyScenario = useCallback((state: Partial<ScenarioState> & { scan?: Partial<ScanData> }) => {
    if (typeof state.budget === 'number' && Number.isFinite(state.budget)) setBudgetState(Math.max(0, Math.min(MAX_OVERRIDE, state.budget)));
    if (state.events) setEvents(readEvents(state.events, { ...NO_EVENTS }));
    if (state.subs) setSubs({ ...defaultSubs, ...state.subs });
    if (state.costOverrides) setCostOverrides({ ...state.costOverrides });
    if (typeof state.austerity === 'boolean') setAusterity(state.austerity);
    if (state.scan) setScan((s) => ({ ...s, ...state.scan }));
  }, []);

  const setLang = useCallback((next: Lang) => setLangState(next), []);

  const resetDemo = useCallback(() => {
    setBudgetState(BASELINE_BUDGET);
    setEvents({ ...NO_EVENTS });
    setSubs({ ...defaultSubs });
    setSelectedStrategy(null);
    setAusterity(false);
    setScan({ ...INITIAL_SCAN });
    setCostOverrides({});
  }, []);

  const evals = useMemo(() => evaluateAll(budget, events, subs, costOverrides), [budget, events, subs, costOverrides]);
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
    costOverrides,
    setCostOverride,
    resetCostOverrides,
    snapshots,
    saveSnapshot,
    deleteSnapshot,
    currentScenario,
    applyScenario,
    lang,
    setLang,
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
