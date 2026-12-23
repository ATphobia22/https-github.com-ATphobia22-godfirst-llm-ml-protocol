import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, FileJson, FileText, ShieldCheck } from 'lucide-react';
import {
  buildComplianceMarkdown,
  buildComplianceSpec,
  COMPLIANCE_CONTROLS,
  FRAMEWORKS,
  type FrameworkName,
} from '../data/complianceData';

interface ComplianceMatrixProps {
  completedControlIds: string[];
  onToggleControls: (controlIds: string[]) => void;
}

function downloadTextFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1_000);
}

export const ComplianceMatrix: React.FC<ComplianceMatrixProps> = ({
  completedControlIds,
  onToggleControls,
}) => {
  const [activeFramework, setActiveFramework] = useState<FrameworkName | 'ALL'>('ALL');
  const spec = useMemo(
    () => buildComplianceSpec({ completedControlIds }),
    [completedControlIds],
  );
  const visibleFrameworks = activeFramework === 'ALL' ? FRAMEWORKS : [activeFramework];

  const exportJson = (): void => {
    downloadTextFile(
      `${JSON.stringify(spec, null, 2)}\\n`,
      `${spec.standard.toLowerCase()}-conformity-spec.json`,
      'application/json;charset=utf-8',
    );
  };

  const exportMarkdown = (): void => {
    downloadTextFile(
      buildComplianceMarkdown(spec),
      `${spec.standard.toLowerCase()}-conformity-spec.md`,
      'text/markdown;charset=utf-8',
    );
  };

  return (
    <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-3xl">
          <div className="flex items-center gap-2 text-emerald-700">
            <ShieldCheck className="h-5 w-5" />
            <h3 className="text-lg font-semibold">{spec.standard} Compliance Crosswalk</h3>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Six executive-level controls mapped to NIST AI RMF, the EU AI Act, and ISO/IEC 42001.
            Each summary control is linked to the detailed evidence register below; it is verified
            only when every linked control has been reviewed.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exportMarkdown} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            <FileText className="h-4 w-4" /> Export .md
          </button>
          <button type="button" onClick={exportJson} className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-600">
            <FileJson className="h-4 w-4" /> Export .json
          </button>
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-medium text-slate-500">Framework:</span>
          {(['ALL', ...FRAMEWORKS] as const).map((framework) => (
            <button
              key={framework}
              type="button"
              onClick={() => setActiveFramework(framework)}
              aria-pressed={activeFramework === framework}
              className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition ${activeFramework === framework
                ? 'border-emerald-700 bg-emerald-50 text-emerald-800'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400'}`}
            >
              {framework}
            </button>
          ))}
        </div>
        <div className="min-w-44 flex-1 sm:max-w-64">
          <div className="mb-1 flex justify-between text-xs text-slate-600">
            <span>Evidence-linked readiness</span>
            <strong className="font-mono text-emerald-800">{spec.verifiedControls}/{spec.totalControls} · {spec.readinessPct}%</strong>
          </div>
          <div
            className="h-2 overflow-hidden rounded-full bg-slate-200"
            role="progressbar"
            aria-label="Compliance summary readiness"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={spec.readinessPct}
          >
            <div className="h-full rounded-full bg-emerald-600 transition-all" style={{ width: `${spec.readinessPct}%` }} />
          </div>
        </div>
      </div>

      <div className="grid gap-3">
        {spec.controls.map((control) => {
          const verifiedCount = control.linkedControlIds.filter((id) => completedControlIds.includes(id)).length;
          return (
            <article key={control.id} className={`rounded-xl border p-4 transition ${control.verified ? 'border-emerald-300 bg-emerald-50/40' : 'border-slate-200 bg-white'}`}>
              <div className="flex items-start gap-3">
                <input
                  id={`compliance-${control.id}`}
                  type="checkbox"
                  checked={control.verified}
                  onChange={() => onToggleControls(control.linkedControlIds)}
                  aria-label={`Mark ${control.id} supporting evidence controls complete`}
                  className="mt-1 h-4 w-4 rounded border-slate-300 accent-emerald-700"
                />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <label htmlFor={`compliance-${control.id}`} className="cursor-pointer text-sm font-semibold text-slate-900">
                      {control.id} · {control.pillar}
                    </label>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">{control.tier}</span>
                    {control.verified && <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-label="Verified" />}
                  </div>
                  <p className="text-sm leading-relaxed text-slate-700">{control.requirement}</p>
                  <p className="rounded-md bg-slate-950 px-3 py-2 font-mono text-xs leading-relaxed text-sky-200">
                    RTL / system mechanism: {control.hardwareMechanism}
                  </p>
                  <div className="grid gap-2 md:grid-cols-3">
                    {visibleFrameworks.map((framework) => (
                      <div key={framework} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                        <h4 className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{framework}</h4>
                        <p className="mt-1 text-xs leading-relaxed text-slate-700">{control.mappings[framework]}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] text-slate-500">Supporting detailed controls: {verifiedCount}/{control.linkedControlIds.length} verified</p>
                    <p className="text-[11px] leading-relaxed text-amber-800">{control.implementationBoundary}</p>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <p className="text-xs leading-relaxed text-slate-500">
        A checked control is an internal evidence-tracking status, not a legal conclusion or certification.
        Framework mappings are proposed crosswalks and must be assessed against the applicable system,
        actor role, intended purpose, jurisdiction, and current authoritative requirements.
      </p>
    </section>
  );
};

export default ComplianceMatrix;
