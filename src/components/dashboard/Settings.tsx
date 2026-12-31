import { useEffect, useState } from 'react';
import { Check, Eye, EyeOff, Languages, RotateCcw, Save, Server, SlidersHorizontal } from 'lucide-react';
import { useAppStore, type ScanData } from '../../store/AppStore';
import { tamilLabelCount } from '../../lib/i18n';
import { DashNote, PageHeader, Panel, PanelHead, dashBtn, inputCls, labelCls } from './ui';
import { SimBadge } from '../ui/Primitives';

const PROFILE_FIELDS: { key: keyof ScanData; label: string }[] = [
  { key: 'businessName', label: 'Business name' },
  { key: 'businessType', label: 'Business type' },
  { key: 'city', label: 'City' },
  { key: 'crisisType', label: 'Crisis type' },
  { key: 'premises', label: 'Premises address' },
];

const API_ENDPOINTS = [
  { method: 'POST', path: '/api/scan', note: 'Upload evidence and receive the structured crisis profile.' },
  { method: 'GET', path: '/api/dependencies', note: 'Return the dependency graph with node states.' },
  { method: 'POST', path: '/api/strategies/evaluate', note: 'Run the rule engine on budget, events and substitutions.' },
  { method: 'POST', path: '/api/stress-test', note: 'Apply one or more shocks and return the before/after ranking.' },
  { method: 'GET', path: '/api/reports', note: 'Generate the recovery report from the current state.' },
];

export default function Settings() {
  const { scan, updateScan, lite, setLite, resetDemo, resetScan, toast, budget, activeEvents, lang, setLang, costOverrides, snapshots } = useAppStore();
  const [draft, setDraft] = useState<Pick<ScanData, 'businessName' | 'businessType' | 'city' | 'crisisType' | 'premises'>>({
    businessName: scan.businessName,
    businessType: scan.businessType,
    city: scan.city,
    crisisType: scan.crisisType,
    premises: scan.premises,
  });

  useEffect(() => {
    setDraft({
      businessName: scan.businessName,
      businessType: scan.businessType,
      city: scan.city,
      crisisType: scan.crisisType,
      premises: scan.premises,
    });
  }, [scan.businessName, scan.businessType, scan.city, scan.crisisType, scan.premises]);

  const dirty = PROFILE_FIELDS.some((f) => draft[f.key as keyof typeof draft] !== scan[f.key]);

  const save = () => {
    if (!draft.businessName.trim()) {
      toast('Business name is required', 'Add a name so reports and the sidebar can show it.', 'coral');
      return;
    }
    updateScan(draft);
    toast('Business profile saved', 'The sidebar, overview and reports now use these details.', 'sage');
  };

  const restoreProfile = () => {
    resetScan();
    toast('Profile restored', 'The sample Kayal Kitchen profile is back.', 'gold');
  };

  const reset = () => {
    resetDemo();
    toast('Scenario reset', 'Budget, shocks, substitutions, scan and profile are back to the baseline demo.', 'gold');
  };

  return (
    <div>
      <PageHeader
        eyebrow="Module 08 · Settings"
        title="Business profile and demo controls."
        desc="Change the business details used across the dashboard. Control motion and reset the simulated flood scenario. No data leaves this browser."
        right={<SimBadge dark />}
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-5">
          <Panel>
            <PanelHead
              title="Business profile"
              eyebrow="Used by sidebar, overview, reports and scan"
              action={
                <button type="button" onClick={restoreProfile} className="text-xs font-medium text-copper transition hover:text-forest">
                  Restore sample profile
                </button>
              }
            />
            <div className="p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                {PROFILE_FIELDS.map((f) => (
                  <div key={f.key} className={f.key === 'premises' ? 'sm:col-span-2' : ''}>
                    <label htmlFor={`profile-${f.key}`} className={labelCls}>
                      {f.label}
                    </label>
                    <input
                      id={`profile-${f.key}`}
                      value={draft[f.key as keyof typeof draft]}
                      onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))}
                      className={inputCls}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button type="button" onClick={save} disabled={!dirty} className={dashBtn.primary}>
                  {dirty ? <Save size={14} /> : <Check size={14} />}
                  {dirty ? 'Save profile' : 'Profile saved'}
                </button>
                {dirty && (
                  <span className="text-xs text-ink/50">You have unsaved changes.</span>
                )}
              </div>
            </div>
          </Panel>

          <Panel>
            <PanelHead title="Display and motion" eyebrow="Accessibility" />
            <div className="p-5">
              <div className="flex flex-col gap-4 rounded-xl border border-ink/10 bg-white/50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-champagne/50 bg-champagne/15 text-copper">
                    {lite ? <EyeOff size={17} /> : <Eye size={17} />}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink">Lite mode (reduced motion)</p>
                    <p className="mt-1 max-w-lg text-xs leading-relaxed text-ink/60">
                      Turns off the 3D dashboard backdrop and shortens the stress-test animation. It is on by default when your system asks for reduced motion.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={lite}
                  aria-label="Toggle lite mode"
                  onClick={() => {
                    setLite(!lite);
                    toast(lite ? 'Lite mode off' : 'Lite mode on', lite ? 'The 3D backdrop returns.' : 'Animations are shorter and the backdrop is hidden.', 'gold');
                  }}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition ${lite ? 'bg-forest' : 'bg-ink/20'}`}
                >
                  <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${lite ? 'left-6' : 'left-1'}`} />
                </button>
              </div>
            </div>
          </Panel>

          <Panel>
            <PanelHead title="Language" eyebrow="Tamil is in beta" />
            <div className="p-5">
              <div className="flex flex-col gap-4 rounded-xl border border-ink/10 bg-white/50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-champagne/50 bg-champagne/15 text-copper">
                    <Languages size={17} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink">Dashboard language</p>
                    <p className="mt-1 max-w-lg text-xs leading-relaxed text-ink/60">
                      Tamil covers navigation, module headings and report section titles ({tamilLabelCount()} labels). Other text stays in English. Numbers and rupees do not change.
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1 rounded-full border border-ink/15 bg-white/60 p-1" role="group" aria-label="Dashboard language">
                  {([
                    { key: 'en' as const, label: 'English' },
                    { key: 'ta' as const, label: 'தமிழ்' },
                  ]).map((l) => (
                    <button
                      key={l.key}
                      type="button"
                      aria-pressed={lang === l.key}
                      onClick={() => {
                        setLang(l.key);
                        toast(l.key === 'ta' ? 'Language: Tamil (beta)' : 'Language: English', l.key === 'ta' ? 'Navigation and headings are now in Tamil.' : 'The dashboard is back in English.', 'gold');
                      }}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${lang === l.key ? 'bg-forest text-ivory' : 'text-ink/65 hover:text-ink'}`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Panel>

          <Panel>
            <PanelHead title="Architecture notes" eyebrow="Prototype · ready for a FastAPI backend" />
            <div className="space-y-4 p-5">
              <div className="flex items-start gap-3 rounded-xl border border-ink/10 bg-white/50 p-4">
                <Server size={16} className="mt-0.5 shrink-0 text-copper" />
                <p className="text-xs leading-relaxed text-ink/65">
                  This prototype runs fully in the browser. The rule engine in <code className="rounded bg-ink/5 px-1 py-0.5 font-mono text-[11px]">src/lib/engine.ts</code> is pure TypeScript. A matching FastAPI service is in <code className="rounded bg-ink/5 px-1 py-0.5 font-mono text-[11px]">backend/</code>. Set <code className="rounded bg-ink/5 px-1 py-0.5 font-mono text-[11px]">VITE_API_URL</code> and <code className="rounded bg-ink/5 px-1 py-0.5 font-mono text-[11px]">VITE_OCR_ENDPOINT</code> when a hosted API is ready.
                </p>
              </div>
              <div className="overflow-x-auto rounded-xl border border-ink/10 bg-white/45">
                <table className="w-full min-w-[520px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-ink/10 font-mono text-[9px] uppercase tracking-[0.14em] text-ink/45">
                      <th className="px-4 py-3 font-medium">Method</th>
                      <th className="px-3 py-3 font-medium">Planned endpoint</th>
                      <th className="px-3 py-3 font-medium">Purpose</th>
                    </tr>
                  </thead>
                  <tbody>
                    {API_ENDPOINTS.map((e) => (
                      <tr key={e.path} className="border-b border-ink/[0.06] last:border-0">
                        <td className="px-4 py-3 font-mono text-[10px] font-semibold text-copper">{e.method}</td>
                        <td className="px-3 py-3 font-mono text-[11px] text-ink">{e.path}</td>
                        <td className="px-3 py-3 leading-relaxed text-ink/60">{e.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs leading-relaxed text-ink/55">
                Principle: <span className="font-medium text-ink">AI reads. Rules decide.</span> A language model can structure photos and notes. Feasibility, cost limits and ranking come from deterministic rules that can be checked and explained.
              </p>
            </div>
          </Panel>
        </div>

        <aside className="min-w-0 space-y-5 xl:sticky xl:top-20 xl:self-start">
          <Panel dark>
            <PanelHead dark title="Current demo state" eyebrow="Live values" />
            <ul className="space-y-2.5 p-5 text-xs">
              {[
                { l: 'Business', v: scan.businessName },
                { l: 'Crisis', v: scan.crisisType },
                { l: 'Recovery budget', v: '₹' + budget.toLocaleString('en-IN') },
                { l: 'Active shocks', v: activeEvents.length ? String(activeEvents.length) : 'None' },
                { l: 'Motion', v: lite ? 'Lite' : 'Full' },
                { l: 'Storage', v: `This browser · ${Object.keys(costOverrides).length} quote edit${Object.keys(costOverrides).length === 1 ? '' : 's'} · ${snapshots.length} snapshot${snapshots.length === 1 ? '' : 's'}` },
                { l: 'Language', v: lang === 'ta' ? 'Tamil (beta)' : 'English' },
                { l: 'Offline', v: 'Ready after first visit' },
              ].map((r) => (
                <li key={r.l} className="flex items-center justify-between gap-3 border-b border-white/[0.07] pb-2 last:border-0 last:pb-0">
                  <span className="text-ivory/50">{r.l}</span>
                  <span className="font-medium text-ivory/85">{r.v}</span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel dark>
            <PanelHead dark title="Reset the scenario" eyebrow="Start the demo from day one" />
            <div className="p-5">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-coral/45 bg-coral/10 text-[#F09A8A]">
                  <RotateCcw size={16} />
                </span>
                <p className="text-xs leading-relaxed text-ivory/60">
                  This sets the budget to ₹1,80,000, removes all shocks, restores the default substitutions, the sample scan and the original profile.
                </p>
              </div>
              <button
                type="button"
                onClick={reset}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border border-coral/50 bg-coral/15 px-4 py-2.5 text-[13px] font-medium text-[#F09A8A] transition hover:bg-coral/25 active:scale-[0.97]"
              >
                <RotateCcw size={14} /> Reset demo to baseline
              </button>
            </div>
          </Panel>

          <Panel>
            <PanelHead title="About this prototype" eyebrow="ALTURA · Team INNOVNEXA" />
            <div className="p-5 text-xs leading-relaxed text-ink/60">
              <p className="flex items-center gap-2 font-medium text-ink">
                <SlidersHorizontal size={14} className="text-copper" /> Chennai Institute of Technology · Theme 04 Worst Day Ever
              </p>
              <p className="mt-2">
                Built by Kayalvizhi J, Yashaswini M, Aarthi L and Harini S. All figures are illustrative sample estimates. Final decisions stay with owners and professionals.
              </p>
            </div>
          </Panel>
        </aside>
      </div>

      <DashNote />
    </div>
  );
}
