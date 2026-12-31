import { useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, ClipboardCopy, Download, FileText, Link2, Printer, ShieldAlert } from 'lucide-react';
import { useAppStore, type ScanData } from '../../store/AppStore';
import { COST_CATEGORY_LABELS, STRESS_EVENTS, inr, type CostCategory, type Events } from '../../lib/data';
import { budgetPlan, recommendationReason, type Subs } from '../../lib/engine';
import { decodeScenario, encodeScenario } from '../../lib/share';
import { translate } from '../../lib/i18n';
import { DashNote, PageHeader, Panel, PanelHead, StatusPill, dashBtn } from './ui';
import { SimBadge } from '../ui/Primitives';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export default function Reports() {
  const { scan, budget, evals, top, austerity, subs, events, costOverrides, lang, applyScenario, toast } = useAppStore();
  const [params, setParams] = useSearchParams();
  const sharedApplied = useRef(false);
  const plan = budgetPlan(budget, top?.cost ?? 0, austerity, costOverrides);

  // A shared report link carries the scenario in ?s=...
  useEffect(() => {
    const raw = params.get('s');
    if (!raw || sharedApplied.current) return;
    sharedApplied.current = true;
    const state = decodeScenario(raw);
    if (!state) {
      toast('Share link is not valid', 'The scenario in this link could not be read. The current state is shown.', 'coral');
      return;
    }
    applyScenario({
      budget: state.budget,
      events: state.events as unknown as Events,
      subs: state.subs as unknown as Subs,
      costOverrides: state.costOverrides,
      austerity: !!state.austerity,
      scan: state.scan as Partial<ScanData>,
    });
    toast('Shared scenario loaded', 'The report now shows the scenario from the link.', 'sage');
  }, [params, applyScenario, toast]);

  const copyLink = async () => {
    const encoded = encodeScenario({
      v: 1,
      budget,
      events: { ...events },
      subs: { ...subs },
      costOverrides: { ...costOverrides },
      austerity,
      scan: { ...scan },
    });
    const url = `${window.location.origin}${window.location.pathname}#/app/reports?s=${encoded}`;
    setParams({ s: encoded }, { replace: true });
    try {
      await navigator.clipboard.writeText(url);
      toast('Share link copied', 'Anyone who opens it sees this exact scenario and report.', 'sage');
    } catch {
      toast('Share link is ready', 'Copy it from the address bar. Clipboard access was blocked.', 'gold');
    }
  };

  const sorted = useMemo(
    () =>
      [...evals].sort((a, b) => {
        if (a.rank && b.rank) return a.rank - b.rank;
        if (a.rank) return -1;
        if (b.rank) return 1;
        return a.cost - b.cost;
      }),
    [evals],
  );

  const constraints = useMemo(() => {
    const list: string[] = [];
    STRESS_EVENTS.forEach((e) => {
      if (events[e.key]) list.push(e.scenario);
    });
    if (budget === 126_000) list.push('Recovery budget cut by 30%');
    return list;
  }, [events, budget]);

  const t = (s: string) => translate(lang, s);

  const reportText = useMemo(() => {
    const lines: string[] = [];
    lines.push(t('ALTURA — CRISIS RECOVERY REPORT'));
    lines.push('Simulated sample report. All figures are illustrative estimates.');
    lines.push('');
    lines.push('BUSINESS');
    lines.push(`Name: ${scan.businessName}`);
    lines.push(`Type: ${scan.businessType}`);
    lines.push(`City: ${scan.city}`);
    lines.push(`Crisis: ${scan.crisisType}`);
    lines.push(`Premises: ${scan.premises}`);
    lines.push('');
    lines.push('INCIDENT');
    lines.push(scan.incident);
    lines.push('');
    lines.push('DAMAGE AND LOSSES');
    lines.push(`Damaged equipment: ${scan.damagedEquipment}`);
    lines.push(`Lost stock: ${scan.lostResources}`);
    lines.push(`Affected operations: ${scan.affectedOps}`);
    lines.push('');
    lines.push('RECOMMENDED STRATEGY');
    if (top) {
      lines.push(`#${top.rank} ${top.strategy.name}`);
      lines.push(recommendationReason(top));
      lines.push(`Reasons: ${top.reasons.join('; ')}`);
    } else {
      lines.push('No strategy meets every rule under the current constraints.');
    }
    lines.push('');
    lines.push('STRATEGY COMPARISON');
    sorted.forEach((e) => {
      lines.push(`- ${e.strategy.id} ${e.strategy.name}: cost ${inr(e.cost)}, ${e.days} days, ${e.coverage}% coverage, status ${e.status}${e.rank ? `, rank #${e.rank}` : ''}`);
      if (e.missing.length) lines.push(`  Missing resources: ${e.missing.join(', ')}`);
      if (e.shortfall > 0) lines.push(`  Budget shortfall: ${inr(e.shortfall)}`);
    });
    lines.push('');
    lines.push('BUDGET');
    lines.push(`Available: ${inr(budget)}`);
    lines.push(`Essential spend (top plan): ${inr(plan.essential)}`);
    lines.push(`Non-essential spend: ${inr(plan.nonEssential)}${austerity ? ' (austerity mode, 60% cut)' : ''}`);
    lines.push(`Reserve after plan: ${inr(plan.remaining)}`);
    lines.push('');
    lines.push('ACTIVE CONSTRAINTS');
    lines.push(constraints.length ? constraints.map((c) => `- ${c}`).join('\n') : '- None. Baseline scenario.');
    lines.push('');
    lines.push('SUBSTITUTIONS IN USE');
    lines.push(`- S2 equipment: ${subs.S2 === 'rent_oven' ? 'Rent a replacement oven' : 'Borrow a partner oven'}`);
    lines.push(`- S3 kitchen: ${subs.S3 === 'shared_kitchen' ? 'Shared kitchen facility' : 'Outsourced food preparation'}`);
    lines.push('');
    lines.push('NOTE');
    lines.push('AI reads. Rules decide. Final decisions stay with owners and professionals.');
    return lines.join('\n');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scan, budget, sorted, top, plan, austerity, constraints, subs, lang]);

  const download = () => {
    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `altura-recovery-report-${scan.businessName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast('Report downloaded', 'The text report was saved to your downloads folder.', 'sage');
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(reportText);
      toast('Summary copied', 'Paste it into an email, a message or a document.', 'sage');
    } catch {
      toast('Copy failed', 'Your browser blocked clipboard access. Use Download instead.', 'coral');
    }
  };

  const print = () => {
    const w = window.open('', '_blank', 'width=900,height=1200');
    if (!w) {
      toast('Print window blocked', 'Allow pop-ups for this site, or use Download instead.', 'coral');
      return;
    }
    const rows = sorted
      .map(
        (e) =>
          `<tr><td>${esc(e.strategy.id)} · ${esc(e.strategy.name)}</td><td>${esc(inr(e.cost))}</td><td>${e.days} d</td><td>${e.coverage}%</td><td>${e.rank ? '#' + e.rank : 'Not ranked'}</td><td>${esc(e.status)}</td></tr>`,
      )
      .join('');
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>ALTURA Recovery Report — ${esc(scan.businessName)}</title>
<style>
  body{font-family:Georgia,'Times New Roman',serif;color:#1b1d19;max-width:760px;margin:36px auto;padding:0 20px;line-height:1.5}
  h1{font-size:26px;letter-spacing:.14em;margin:0 0 4px}
  .sub{font-family:ui-monospace,monospace;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:#8a6b3e}
  h2{font-size:15px;margin:26px 0 8px;border-bottom:1px solid #d9d3c5;padding-bottom:5px}
  p,li{font-size:13px}
  table{width:100%;border-collapse:collapse;font-size:12px}
  th,td{text-align:left;padding:6px 8px;border-bottom:1px solid #d9d3c5}
  th{font-family:ui-monospace,monospace;font-size:10px;text-transform:uppercase;letter-spacing:.12em;color:#6c6f66}
  .note{margin-top:28px;font-size:11px;color:#6c6f66}
  @media print{body{margin:0}}
</style></head><body>
<p class="sub">ALTURA · Crisis recovery report · simulated sample</p>
<h1>${esc(scan.businessName)}</h1>
<p>${esc(scan.businessType)} · ${esc(scan.city)} · ${esc(scan.crisisType)} crisis</p>
<h2>Incident</h2>
<p>${esc(scan.incident)}</p>
<h2>Damage and losses</h2>
<p><strong>Equipment:</strong> ${esc(scan.damagedEquipment)}</p>
<p><strong>Stock:</strong> ${esc(scan.lostResources)}</p>
<p><strong>Operations:</strong> ${esc(scan.affectedOps)}</p>
<h2>Recommended strategy</h2>
${top ? `<p><strong>#${top.rank} ${esc(top.strategy.name)}</strong> — ${esc(recommendationReason(top))}</p><p>${top.reasons.map(esc).join('<br>')}</p>` : '<p>No strategy meets every rule under the current constraints.</p>'}
<h2>Strategy comparison</h2>
<table><thead><tr><th>Strategy</th><th>Est. cost</th><th>Time</th><th>Coverage</th><th>Rank</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>
<h2>Budget</h2>
<p>Available: ${esc(inr(budget))} · Essential: ${esc(inr(plan.essential))} · Non-essential: ${esc(inr(plan.nonEssential))}${austerity ? ' (trimmed 60%)' : ''} · Reserve: ${esc(inr(plan.remaining))}</p>
<h2>Active constraints</h2>
<p>${constraints.length ? constraints.map(esc).join('<br>') : 'None. Baseline scenario.'}</p>
<p class="note">AI reads. Rules decide. All figures are illustrative sample estimates. Final decisions stay with owners and professionals.</p>
</body></html>`;
    w.document.open();
    w.document.write(html);
    w.document.close();
    w.focus();
    window.setTimeout(() => w.print(), 350);
    toast('Print preview opened', 'Use your browser print dialog to save a PDF.', 'gold');
  };

  return (
    <div>
      <PageHeader
        eyebrow="Module 07 · Reports"
        title="A recovery report the owner can act on."
        desc="One page with the incident, the ranked options, the recommended plan and the budget. Download it as text, copy it into a message, or print it as a PDF."
        right={
          <>
            <SimBadge dark />
            <button type="button" onClick={copyLink} className={dashBtn.ghost}>
              <Link2 size={14} /> {t('Copy share link')}
            </button>
            <button type="button" onClick={copy} className={dashBtn.ghost}>
              <ClipboardCopy size={14} /> {t('Copy summary')}
            </button>
            <button type="button" onClick={print} className={dashBtn.ghost}>
              <Printer size={14} /> {t('Print / PDF')}
            </button>
            <button type="button" onClick={download} className={dashBtn.gold}>
              <Download size={15} /> {t('Download .txt')}
            </button>
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          <Panel className="overflow-hidden">
            <div className="border-b border-ink/10 bg-forest px-6 py-6 text-ivory sm:px-8 sm:py-8">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-champagne/80">ALTURA · Crisis recovery report · simulated sample</p>
              <h2 className="mt-3 text-3xl font-medium leading-tight tracking-tight sm:text-4xl">{scan.businessName}</h2>
              <p className="mt-2 text-sm text-ivory/65">
                {scan.businessType} · {scan.city} · {scan.crisisType} crisis
              </p>
            </div>

            <div className="space-y-7 p-5 sm:p-8">
              <section>
                <h3 className="font-mono text-[10px] uppercase tracking-[0.18em] text-copper">{t('01 · Incident')}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/75">{scan.incident}</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {[
                    { l: 'Damaged equipment', v: scan.damagedEquipment },
                    { l: 'Lost stock', v: scan.lostResources },
                    { l: 'Affected operations', v: scan.affectedOps },
                  ].map((d) => (
                    <div key={d.l} className="rounded-xl border border-ink/10 bg-white/55 p-3.5">
                      <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink/45">{d.l}</p>
                      <p className="mt-1.5 text-xs leading-relaxed text-ink/75">{d.v}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="font-mono text-[10px] uppercase tracking-[0.18em] text-copper">{t('02 · Recommended strategy')}</h3>
                {top ? (
                  <div className="mt-3 rounded-2xl border border-champagne/60 bg-champagne/[0.1] p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-forest px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-champagne">Rank #{top.rank}</span>
                      <StatusPill status={top.status} size="xs" />
                    </div>
                    <h4 className="mt-3 text-xl font-semibold leading-tight tracking-tight text-ink">{top.strategy.name}</h4>
                    <p className="mt-2 text-sm leading-relaxed text-ink/70">{recommendationReason(top)}</p>
                    <ul className="mt-3 space-y-1.5">
                      {top.reasons.map((r, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-ink/70">
                          {top.status === 'infeasible' ? <ShieldAlert size={13} className="mt-0.5 shrink-0 text-coral" /> : <Check size={13} className="mt-0.5 shrink-0 text-[#5F8A54]" />}
                          {r}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-4 grid grid-cols-3 gap-2">
                      {[
                        { l: 'Est. cost', v: inr(top.cost) },
                        { l: 'Time to start', v: `${top.days} d` },
                        { l: 'Coverage', v: `${top.coverage}%` },
                      ].map((m) => (
                        <div key={m.l} className="rounded-xl border border-ink/10 bg-white/60 p-3">
                          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink/45">{m.l}</p>
                          <p className="mt-1 text-base font-semibold text-ink">{m.v}</p>
                        </div>
                      ))}
                    </div>
                    {top.split && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {(Object.keys(top.split) as CostCategory[]).filter((k) => top.split[k] > 0).map((k) => (
                          <span key={k} className="rounded-full border border-ink/10 bg-white/65 px-2.5 py-1 text-[11px] text-ink/65">
                            {COST_CATEGORY_LABELS[k]}: {inr(top.split[k])}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="mt-3 rounded-2xl border border-coral/45 bg-coral/10 p-5 text-sm leading-relaxed text-[#A2382E]">
                    No strategy meets every rule under the current constraints. Raise the budget or remove a shock in the Stress Tester.
                  </p>
                )}
              </section>

              <section>
                <h3 className="font-mono text-[10px] uppercase tracking-[0.18em] text-copper">{t('03 · Strategy comparison')}</h3>
                <div className="mt-3 overflow-x-auto rounded-xl border border-ink/10 bg-white/45">
                  <table className="w-full min-w-[600px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-ink/10 font-mono text-[9px] uppercase tracking-[0.14em] text-ink/45">
                        <th className="px-4 py-3 font-medium">Strategy</th>
                        <th className="px-3 py-3 font-medium">Est. cost</th>
                        <th className="px-3 py-3 font-medium">Time</th>
                        <th className="px-3 py-3 font-medium">Coverage</th>
                        <th className="px-3 py-3 font-medium">Rank</th>
                        <th className="px-3 py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sorted.map((e) => (
                        <tr key={e.strategy.id} className="border-b border-ink/[0.06] last:border-0">
                          <td className="px-4 py-3.5">
                            <p className="font-medium text-ink">{e.strategy.name}</p>
                            <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink/40">{e.strategy.id}</p>
                          </td>
                          <td className="px-3 py-3.5 font-mono text-ink/75">{inr(e.cost)}</td>
                          <td className="px-3 py-3.5 text-ink/70">{e.days} d</td>
                          <td className="px-3 py-3.5 text-ink/70">{e.coverage}%</td>
                          <td className="px-3 py-3.5 font-mono font-semibold text-ink">{e.rank ? `#${e.rank}` : '—'}</td>
                          <td className="px-3 py-3.5"><StatusPill status={e.status} size="xs" /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section>
                <h3 className="font-mono text-[10px] uppercase tracking-[0.18em] text-copper">{t('04 · Budget plan')}</h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-4">
                  {[
                    { l: 'Available', v: inr(budget) },
                    { l: 'Essential', v: inr(plan.essential) },
                    { l: 'Non-essential', v: inr(plan.nonEssential) },
                    { l: plan.remaining < 0 ? 'Shortfall' : 'Reserve', v: inr(Math.abs(plan.remaining)) },
                  ].map((m) => (
                    <div key={m.l} className="rounded-xl border border-ink/10 bg-white/55 p-3.5">
                      <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink/45">{m.l}</p>
                      <p className="mt-1 text-base font-semibold text-ink">{m.v}</p>
                    </div>
                  ))}
                </div>
                {austerity && <p className="mt-2 text-xs text-ink/55">Austerity mode is on: non-essential spend is cut by 60%.</p>}
              </section>

              <section>
                <h3 className="font-mono text-[10px] uppercase tracking-[0.18em] text-copper">{t('05 · Active constraints')}</h3>
                {constraints.length ? (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {constraints.map((c) => (
                      <li key={c} className="rounded-full border border-coral/40 bg-coral/10 px-3 py-1 text-[11px] font-medium text-[#A2382E]">{c}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-ink/60">None. This report uses the baseline scenario after the flood.</p>
                )}
              </section>

              <p className="border-t border-ink/10 pt-4 text-[11px] leading-relaxed text-ink/50">
                {t('AI reads. Rules decide. All figures are illustrative sample estimates for a simulated restaurant crisis. Final decisions stay with owners and professionals.')}
              </p>
            </div>
          </Panel>
        </div>

        <aside className="min-w-0 space-y-5 xl:sticky xl:top-20 xl:self-start">
          <Panel dark>
            <PanelHead dark title="Report actions" eyebrow="Export options" />
            <div className="space-y-2.5 p-5">
              <button type="button" onClick={copyLink} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-champagne px-4 py-2.5 text-[13px] font-semibold text-obsidian transition hover:bg-[#D8C08C]">
                <Link2 size={14} /> Copy share link
              </button>
              <button type="button" onClick={download} className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-[13px] font-medium text-ivory/85 transition hover:border-champagne/50 hover:text-champagne">
                <Download size={14} /> Download text report
              </button>
              <button type="button" onClick={copy} className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-[13px] font-medium text-ivory/85 transition hover:border-champagne/50 hover:text-champagne">
                <ClipboardCopy size={14} /> Copy summary
              </button>
              <button type="button" onClick={print} className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-[13px] font-medium text-ivory/85 transition hover:border-champagne/50 hover:text-champagne">
                <Printer size={14} /> Print or save as PDF
              </button>
              <p className="pt-2 text-[11px] leading-relaxed text-ivory/45">
                The report is generated from the current state of the rules engine. Change a shock or the budget, and the report changes with it.
              </p>
            </div>
          </Panel>

          <Panel>
            <PanelHead title="Included in this report" eyebrow="Contents" />
            <ul className="space-y-2.5 p-5 text-xs text-ink/65">
              {['Business profile and incident', 'Damage and stock losses', 'Recommended strategy with reasons', 'All four strategies with cost and status', 'Budget plan and reserve', 'Active constraints and substitutions'].map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <FileText size={13} className="mt-0.5 shrink-0 text-copper" /> {t}
                </li>
              ))}
            </ul>
            <div className="px-5 pb-5">
              <Link to="/app/stress" className={dashBtn.ghost}>
                Test another shock first
              </Link>
            </div>
          </Panel>
        </aside>
      </div>

      <DashNote />
    </div>
  );
}
