import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  CloudRain,
  FileText,
  Image as ImageIcon,
  LoaderCircle,
  RefreshCw,
  ScanLine,
  Sparkles,
  Upload,
  Wallet,
  X,
} from 'lucide-react';
import { useAppStore, type ScanData } from '../../store/AppStore';
import { inr } from '../../lib/data';
import {
  fetchRainForecast,
  readEvidenceFile,
  type FileReadResult,
  type WeatherInfo,
} from '../../lib/evidence';
import { DashNote, PageHeader, Panel, PanelHead, dashBtn, inputCls, labelCls } from './ui';
import { SimBadge } from '../ui/Primitives';

const STEPS = ['Upload evidence', 'Extract details', 'Review and edit', 'Confirm budget', 'Map dependencies'];

const STAGES = [
  'Reading uploaded files · simulated OCR',
  'Finding damaged equipment and stock lines',
  'Linking operations to resources',
  'Checking funds and dates',
  'Structuring the crisis profile',
];

const FIELD_GROUPS: {
  title: string;
  fields: { key: keyof ScanData; label: string; area?: boolean; hint?: string }[];
}[] = [
  {
    title: 'Business profile',
    fields: [
      { key: 'businessName', label: 'Business name' },
      { key: 'businessType', label: 'Business type' },
      { key: 'city', label: 'City' },
      { key: 'crisisType', label: 'Crisis type' },
      { key: 'premises', label: 'Premises' },
    ],
  },
  {
    title: 'Incident summary',
    fields: [{ key: 'incident', label: 'What happened', area: true }],
  },
  {
    title: 'Damage and losses',
    fields: [
      { key: 'damagedEquipment', label: 'Damaged equipment', area: true },
      { key: 'lostResources', label: 'Lost stock and resources', area: true },
      { key: 'affectedOps', label: 'Affected operations', area: true },
    ],
  },
];

function fileIcon(name: string) {
  return /\.(jpe?g|png|webp|gif|heic)$/i.test(name) ? <ImageIcon size={13} /> : <FileText size={13} />;
}

const READ_LABEL: Record<FileReadResult['mode'], string> = {
  'local-text': 'Read in browser',
  ocr: 'Read by OCR',
  simulated: 'Simulated',
  failed: 'Not read',
};

function LiveWeather() {
  const { scan } = useAppStore();
  const city = scan.city;
  const [info, setInfo] = useState<WeatherInfo | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const load = () => {
    setLoading(true);
    setError(false);
    fetchRainForecast(city)
      .then((w) => setInfo(w))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    setInfo(null);
    setError(false);
    setLoading(true);
    let alive = true;
    fetchRainForecast(city)
      .then((w) => {
        if (alive) setInfo(w);
      })
      .catch(() => {
        if (alive) setError(true);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [city]);

  return (
    <Panel dark>
      <PanelHead
        dark
        title="Rain outlook"
        eyebrow={`Live forecast · ${info?.place ?? city}`}
        action={
          <button
            type="button"
            onClick={load}
            className="rounded-md p-1.5 text-champagne/80 transition hover:bg-white/10 hover:text-champagne"
            aria-label="Refresh rain forecast"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          </button>
        }
      />
      <div className="p-5">
        {loading && !info ? (
          <p className="text-xs text-ivory/55">Loading the 3-day rain forecast…</p>
        ) : error ? (
          <p className="text-xs leading-relaxed text-ivory/55">
            Could not load the forecast now. The demo still works without it.
          </p>
        ) : info ? (
          <>
            <div className="flex items-start gap-3">
              <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-champagne/40 bg-champagne/10 text-champagne">
                <CloudRain size={16} />
              </span>
              <div>
                <p className="text-sm font-medium text-ivory">
                  {info.heavy ? 'Heavy rain risk in the next 3 days' : 'No heavy rain expected in the next 3 days'}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-ivory/50">
                  Source: {info.source}. The rule engine does not use this data automatically.
                </p>
              </div>
            </div>
            <ul className="mt-4 space-y-2">
              {info.days.map((d) => (
                <li key={d.date} className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs">
                  <span className="text-ivory/60">{d.date}</span>
                  <span className="font-medium text-champagne">
                    {d.rainMm} mm · {d.chancePct}%
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>
    </Panel>
  );
}

export default function CrisisScanner() {
  const { scan, updateScan, setBudget, budget, toast } = useAppStore();
  const navigate = useNavigate();

  const [phase, setPhase] = useState<'idle' | 'extracting' | 'done'>('idle');
  const [stage, setStage] = useState(0);
  const [confirmed, setConfirmed] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [reads, setReads] = useState<Record<string, FileReadResult>>({});
  const timers = useRef<number[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearInterval(t));
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  const extracted = phase === 'done';
  const activeStep = phase === 'idle' ? 0 : phase === 'extracting' ? 1 : confirmed ? 3 : 2;

  const parsedFunds = useMemo(() => {
    const n = Number(String(scan.availableFunds).replace(/[^0-9.]/g, ''));
    return Number.isFinite(n) && n > 0 ? n : 0;
  }, [scan.availableFunds]);
  const budgetSynced = parsedFunds > 0 && parsedFunds === budget;

  const addFiles = async (files: File[]) => {
    const fresh = files.filter((f) => !scan.files.includes(f.name));
    if (!fresh.length) return;
    updateScan({ files: [...scan.files, ...fresh.map((f) => f.name)] });

    const results = await Promise.all(fresh.map((f) => readEvidenceFile(f)));
    const merged: Partial<ScanData> = {};
    const nextReads: Record<string, FileReadResult> = {};
    results.forEach((r) => {
      nextReads[r.name] = r;
      (Object.keys(r.fields) as (keyof FileReadResult['fields'])[]).forEach((k) => {
        const v = r.fields[k];
        if (v && k !== 'availableFunds') merged[k] = v;
      });
      if (r.fields.availableFunds) merged.availableFunds = r.fields.availableFunds;
    });
    setReads((prev) => ({ ...prev, ...nextReads }));
    if (Object.keys(merged).length) updateScan(merged);

    const readCount = results.filter((r) => Object.keys(r.fields).length > 0).length;
    toast(
      `${fresh.length} file${fresh.length > 1 ? 's' : ''} added`,
      readCount
        ? `${readCount} file${readCount > 1 ? 's' : ''} filled details in the crisis profile. Check every field.`
        : 'No details could be read. The simulated scan will use these file names.',
      readCount ? 'sage' : 'gold',
    );
  };

  const removeFile = (name: string) => {
    updateScan({ files: scan.files.filter((f) => f !== name) });
    setReads((prev) => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const startScan = () => {
    if (!scan.files.length) {
      toast('Add at least one file', 'Upload a photo, bill or estimate before starting the scan.', 'coral');
      return;
    }
    clearTimers();
    setPhase('extracting');
    setStage(0);
    setConfirmed(false);
    const stepMs = 720;
    timers.current.push(
      window.setInterval(() => {
        setStage((s) => {
          const next = s + 1;
          if (next >= STAGES.length) {
            clearTimers();
            setPhase('done');
            toast('Scan complete', 'Review the extracted details and correct anything that is wrong.', 'sage');
            return STAGES.length - 1;
          }
          return next;
        });
      }, stepMs) as unknown as number,
    );
  };

  const applyBudget = () => {
    if (parsedFunds <= 0) {
      toast('Enter a valid amount', 'Available funds must be a number above zero.', 'coral');
      return;
    }
    if (parsedFunds > 500_000) {
      toast('Amount is too large', 'This demo caps the recovery budget at ₹5,00,000.', 'coral');
      return;
    }
    setBudget(parsedFunds);
    setConfirmed(true);
    toast('Budget updated', `Recovery budget set to ${inr(parsedFunds)}. All strategies are re-evaluated.`, 'sage');
  };

  return (
    <div>
      <PageHeader
        eyebrow="Module 01 · Crisis Scanner"
        title="Turn a flooded kitchen into structured facts."
        desc="The owner adds photos, bills and a short note. The scanner reads them and fills the crisis profile. In this prototype the extraction is simulated and every field stays editable."
        right={
          <>
            <SimBadge dark />
            <span className="rounded-full border border-ink/12 bg-white/50 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink/60">{scan.files.length} files</span>
          </>
        }
      />

      {/* stepper */}
      <ol className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {STEPS.map((s, i) => {
          const state = i < activeStep ? 'done' : i === activeStep ? 'active' : 'todo';
          return (
            <li
              key={s}
              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-[12px] transition ${
                state === 'active'
                  ? 'border-champagne bg-champagne/15 text-ink'
                  : state === 'done'
                    ? 'border-[#6F8F5E]/40 bg-[#E9EFE2] text-[#38512E]'
                    : 'border-ink/10 bg-white/35 text-ink/45'
              }`}
            >
              <span
                className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border font-mono text-[10px] font-semibold ${
                  state === 'active'
                    ? 'border-champagne bg-champagne text-obsidian'
                    : state === 'done'
                      ? 'border-[#6F8F5E]/50 bg-[#6F8F5E] text-white'
                      : 'border-ink/20'
                }`}
              >
                {state === 'done' ? <Check size={12} /> : i + 1}
              </span>
              <span className="leading-tight">{s}</span>
            </li>
          );
        })}
      </ol>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="min-w-0 space-y-5">
          {/* upload */}
          <Panel>
            <PanelHead
              title="Upload evidence"
              eyebrow="Step 1 · photos, invoices, estimates"
              action={
                <button type="button" className={dashBtn.ghost} onClick={() => inputRef.current?.click()}>
                  <Upload size={14} /> Choose files
                </button>
              }
            />
            <div className="p-4 sm:p-5">
              <input
                ref={inputRef}
                type="file"
                multiple
                className="hidden"
                onChange={(e) => {
                  const files = Array.from(e.target.files ?? []);
                  void addFiles(files);
                  e.target.value = '';
                }}
              />
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  const files = Array.from(e.dataTransfer.files ?? []);
                  if (files.length) void addFiles(files);
                }}
                className={`flex flex-col items-center justify-center rounded-xl border border-dashed px-4 py-9 text-center transition ${
                  dragOver ? 'border-copper bg-champagne/15' : 'border-ink/20 bg-white/40'
                }`}
              >
                <span className="grid h-11 w-11 place-items-center rounded-full border border-champagne/50 bg-champagne/15 text-copper">
                  <Upload size={18} />
                </span>
                <p className="mt-3 text-sm font-medium text-ink">Drop photos, bills or estimates here</p>
                <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink/55">
                  Text files (.txt, .csv, .json, .md) are read inside your browser. Photos and PDFs use a simulated read unless an OCR service is configured. Check every field after a read.
                </p>
              </div>

              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                <AnimatePresence initial={false}>
                  {scan.files.map((f) => (
                    <motion.li
                      key={f}
                      layout
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      className="flex items-center gap-2.5 rounded-lg border border-ink/10 bg-white/60 px-3 py-2"
                    >
                      <span className="text-copper">{fileIcon(f)}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-medium text-ink/80">{f}</span>
                        {reads[f] && (
                          <span className="mt-0.5 block truncate text-[10px] text-ink/50" title={reads[f].note}>
                            {READ_LABEL[reads[f].mode]}
                            {Object.keys(reads[f].fields).length > 0 ? ' · details filled' : ''}
                          </span>
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFile(f)}
                        className="rounded-md p-1 text-ink/40 transition hover:bg-ink/5 hover:text-ink"
                        aria-label={`Remove ${f}`}
                      >
                        <X size={13} />
                      </button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button type="button" onClick={startScan} disabled={phase === 'extracting'} className={dashBtn.primary}>
                  {phase === 'extracting' ? <LoaderCircle size={15} className="animate-spin" /> : <ScanLine size={15} />}
                  {phase === 'extracting' ? 'Scanning…' : extracted ? 'Run scan again' : 'Start simulated scan'}
                </button>
                {extracted && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#38512E]">
                    <Check size={14} /> Extraction complete
                  </span>
                )}
              </div>
            </div>
          </Panel>

          {/* extraction progress */}
          <AnimatePresence>
            {phase === 'extracting' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
                <Panel>
                  <PanelHead title="Reading the evidence" eyebrow="Simulated extraction · AI reads" />
                  <div className="p-5">
                    <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-ink/10">
                      <motion.div
                        className="h-full rounded-full bg-copper"
                        initial={{ width: '4%' }}
                        animate={{ width: `${((stage + 1) / STAGES.length) * 100}%` }}
                        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </div>
                    <ul className="space-y-2.5">
                      {STAGES.map((s, i) => (
                        <li key={s} className="flex items-center gap-3 text-sm">
                          <span
                            className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border ${
                              i < stage
                                ? 'border-[#6F8F5E]/50 bg-[#6F8F5E] text-white'
                                : i === stage
                                  ? 'border-champagne bg-champagne/20 text-copper'
                                  : 'border-ink/15 text-ink/30'
                            }`}
                          >
                            {i < stage ? <Check size={12} /> : i === stage ? <LoaderCircle size={13} className="animate-spin" /> : <span className="font-mono text-[10px]">{i + 1}</span>}
                          </span>
                          <span className={i <= stage ? 'text-ink' : 'text-ink/40'}>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Panel>
              </motion.div>
            )}
          </AnimatePresence>

          {/* review form */}
          <Panel className={extracted ? '' : 'opacity-60'}>
            <PanelHead
              title="Extracted crisis profile"
              eyebrow="Step 2 · review and edit"
              action={
                <button
                  type="button"
                  className="text-xs font-medium text-copper transition hover:text-forest disabled:opacity-40"
                  disabled={!extracted}
                  onClick={() => {
                    updateScan({});
                    toast('Edits saved', 'The crisis profile is used by every module.', 'sage');
                  }}
                >
                  Save edits
                </button>
              }
            />
            <div className="space-y-6 p-4 sm:p-5">
              {!extracted && (
                <p className="rounded-lg border border-champagne/40 bg-champagne/10 px-3.5 py-2.5 text-xs leading-relaxed text-ink/65">
                  Start the simulated scan to fill this form. You can still type in the fields directly.
                </p>
              )}
              {FIELD_GROUPS.map((g) => (
                <div key={g.title}>
                  <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-copper">{g.title}</p>
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    {g.fields.map((f) => (
                      <div key={f.key} className={f.area ? 'sm:col-span-2' : ''}>
                        <label htmlFor={`scan-${f.key}`} className={labelCls}>
                          {f.label}
                        </label>
                        {f.area ? (
                          <textarea
                            id={`scan-${f.key}`}
                            rows={2}
                            value={scan[f.key]}
                            onChange={(e) => updateScan({ [f.key]: e.target.value })}
                            className={`${inputCls} resize-y leading-relaxed`}
                          />
                        ) : (
                          <input
                            id={`scan-${f.key}`}
                            value={scan[f.key]}
                            onChange={(e) => updateScan({ [f.key]: e.target.value })}
                            className={inputCls}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <DashNote />
        </div>

        {/* right column */}
        <aside className="min-w-0 space-y-5 xl:sticky xl:top-20 xl:self-start">
          <LiveWeather />
          <Panel dark>
            <PanelHead dark title="Scan summary" eyebrow="Structured output" />
            <div className="p-5">
              {extracted ? (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
                  {[
                    { l: 'Crisis type', v: scan.crisisType || '—' },
                    { l: 'Damaged equipment lines', v: String((scan.damagedEquipment || '').split(/[,;\n]/).filter((x) => x.trim()).length) },
                    { l: 'Stock loss recorded', v: scan.lostResources ? 'Yes' : 'No' },
                    { l: 'Affected operations', v: String((scan.affectedOps || '').split(/[,;\n]/).filter((x) => x.trim()).length) },
                    { l: 'Available funds', v: parsedFunds > 0 ? inr(parsedFunds) : 'Not readable' },
                  ].map((r) => (
                    <div key={r.l} className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-2.5">
                      <span className="text-xs text-ivory/55">{r.l}</span>
                      <span className="text-sm font-semibold text-champagne">{r.v}</span>
                    </div>
                  ))}
                  <p className="pt-1 text-[11px] leading-relaxed text-ivory/45">
                    AI reads the input. Rules decide feasibility. No figure here is a real quotation.
                  </p>
                </motion.div>
              ) : (
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-champagne/40 bg-champagne/10 text-champagne">
                    <Sparkles size={16} />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-ivory">Nothing extracted yet</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-ivory/55">
                      Add files and start the simulated scan. The scanner will list the damage, losses and operations it finds.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </Panel>

          <Panel dark>
            <PanelHead dark title="Confirm recovery budget" eyebrow="Step 3 · feeds every rule" />
            <div className="p-5">
              <label htmlFor="scan-funds" className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/50">
                Available funds (₹)
              </label>
              <div className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.05] px-3.5 py-2.5">
                <Wallet size={15} className="shrink-0 text-champagne" />
                <input
                  id="scan-funds"
                  inputMode="numeric"
                  value={scan.availableFunds}
                  onChange={(e) => {
                    updateScan({ availableFunds: e.target.value.replace(/[^0-9]/g, '').slice(0, 7) });
                    setConfirmed(false);
                  }}
                  className="w-full bg-transparent text-sm font-medium text-ivory outline-none placeholder:text-ivory/30"
                  placeholder="180000"
                />
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-ivory/50">
                Current budget used by the engine: <span className="font-medium text-ivory/80">{inr(budget)}</span>.
              </p>
              <button type="button" onClick={applyBudget} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-champagne px-4 py-2.5 text-[13px] font-semibold text-obsidian transition hover:bg-[#D8C08C] active:scale-[0.97]">
                {budgetSynced ? <Check size={14} /> : <Wallet size={14} />}
                {budgetSynced ? 'Budget is in sync' : 'Apply to recovery budget'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/app/dependencies')}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-[13px] font-medium text-ivory/85 transition hover:border-champagne/50 hover:text-champagne"
              >
                Next: map dependencies <ArrowRight size={14} />
              </button>
            </div>
          </Panel>
        </aside>
      </div>
    </div>
  );
}
