import { formatLtp, formatSigned } from "@/lib/formatters";
import type { DigestMover } from "@/types/dse";

interface MoverCardsProps {
  title: string;
  rows: DigestMover[];
  tone: "gain" | "loss";
}

export function MoverCards({ title, rows, tone }: MoverCardsProps) {
  const changeClass = tone === "gain" ? "text-emerald-600" : "text-rose-600";

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-medium text-slate-900">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">No movers in this report.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.map((row) => (
            <li
              key={row.ticker}
              className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 last:border-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="font-medium text-slate-900">{row.ticker}</p>
                <p className="truncate text-sm text-slate-500">{row.companyName}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="tabular-nums text-slate-900">{formatLtp(row.ltp)}</p>
                <p className={`tabular-nums text-sm ${changeClass}`}>
                  {formatSigned(row.changePercent)}%
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
