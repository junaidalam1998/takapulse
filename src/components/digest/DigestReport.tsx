import { CircuitRadar } from "@/components/digest/CircuitRadar";
import { MoverCards } from "@/components/digest/MoverCards";
import { formatBdt, formatIndex, formatSigned } from "@/lib/formatters";
import type { DailyReportRow } from "@/types/database";
import type { DigestSummary } from "@/types/dse";

interface DigestReportProps {
  report: DailyReportRow;
  summary: DigestSummary;
}

export function DigestReport({ report, summary }: DigestReportProps) {
  const changeClass = report.dsex_change >= 0 ? "text-emerald-600" : "text-rose-600";

  return (
    <div className="space-y-4">
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">DSEX index</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">
            {report.dsex_index > 0 ? formatIndex(report.dsex_index) : "Unavailable"}
          </p>
          <p className={`mt-1 tabular-nums text-sm ${changeClass}`}>
            {formatSigned(report.dsex_change)} pts
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Turnover</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">
            {formatBdt(report.total_turnover_cr, { decimals: 2 })} Cr
          </p>
          <p className="mt-1 text-sm text-slate-500">Crore BDT</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Market breadth</p>
          <p className="mt-2 text-sm text-slate-900">
            <span className="tabular-nums text-emerald-600">{summary.issuesAdvanced}</span> advanced
          </p>
          <p className="text-sm text-slate-900">
            <span className="tabular-nums text-rose-600">{summary.issuesDeclined}</span> declined
          </p>
          <p className="text-sm text-slate-500">
            <span className="tabular-nums">{summary.issuesUnchanged}</span> unchanged
          </p>
        </div>
      </section>
      {summary.macro ? (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Bangladesh Bank T-Bills as of {summary.macro.effectiveDate}
          </p>
          <p className="mt-2 text-sm tabular-nums text-slate-900">
            91d {summary.macro.tbill91d.toFixed(2)}% · 182d {summary.macro.tbill182d.toFixed(2)}% ·
            364d {summary.macro.tbill364d.toFixed(2)}% · Avg FDR {summary.macro.avgBankFdr.toFixed(2)}%
          </p>
        </section>
      ) : null}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <MoverCards title="Top 5 gainers" rows={summary.gainers} tone="gain" />
        <MoverCards title="Top 5 losers" rows={summary.losers} tone="loss" />
      </div>
      <CircuitRadar hits={summary.circuitHits} />
    </div>
  );
}
