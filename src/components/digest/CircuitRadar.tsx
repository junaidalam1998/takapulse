import { Badge } from "@/components/ui/badge";
import { formatLtp } from "@/lib/formatters";
import type { DigestCircuitHit } from "@/types/dse";

interface CircuitRadarProps {
  hits: DigestCircuitHit[];
}

export function CircuitRadar({ hits }: CircuitRadarProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-medium text-slate-900">Circuit-breaker radar</h2>
      <p className="mt-1 text-sm text-slate-500">
        Tickers that closed at or beyond the DSE upper or lower band.
      </p>
      {hits.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">No circuit-breaker hits in this session.</p>
      ) : (
        <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {hits.map((hit) => (
            <li
              key={`${hit.ticker}-${hit.side}`}
              className="rounded-lg border border-slate-200 bg-slate-50 p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-medium text-slate-900">{hit.ticker}</p>
                <Badge
                  className={
                    hit.side === "upper"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-rose-50 text-rose-700"
                  }
                >
                  {hit.side === "upper" ? "Upper" : "Lower"}
                </Badge>
              </div>
              <p className="mt-1 truncate text-sm text-slate-500">{hit.companyName}</p>
              <p className="mt-2 tabular-nums text-sm text-slate-900">
                LTP {formatLtp(hit.ltp)} · band {formatLtp(hit.circuitLower)}–
                {formatLtp(hit.circuitUpper)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
